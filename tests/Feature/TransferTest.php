<?php

namespace Tests\Feature;

use App\Models\Transfer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TransferTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_has_no_transfer_code(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->missingFlash('code')
        );
    }

    public function test_unknown_routes_show_the_generic_404_page(): void
    {
        $this->get('/retrieve/ABC-234/unknown')->assertNotFound()->assertInertia(fn (Assert $page) => $page
            ->component('not-found')
            ->where('home', url('/'))
            ->where('resource', 'page')
        );
    }

    public function test_missing_transfers_and_downloads_show_the_transfer_404_page(): void
    {
        foreach (['/retrieve/ABC-234', '/retrieve/ABC-234/download/1'] as $path) {
            $this->get($path)->assertNotFound()->assertInertia(fn (Assert $page) => $page
                ->component('not-found')
                ->where('resource', 'transfer')
            );
        }
    }

    public function test_api_and_json_requests_return_a_json_404(): void
    {
        $this->get('/api/unknown')->assertNotFound()->assertJsonStructure(['message']);
        $this->getJson('/retrieve/ABC-234')->assertNotFound()->assertJsonStructure(['message']);
    }

    public function test_inertia_retrieves_the_message_with_the_flashed_code(): void
    {
        $response = $this->post('/upload', ['message' => 'Bonjour'], ['X-Inertia' => 'true']);
        $code = Transfer::sole()->code;
        $response->assertRedirect('/')->assertInertiaFlash('code', $code);

        $home = $this->get('/')->assertInertia(fn (Assert $page) => $page
            ->component('index')
            ->hasFlash('code', $code)
        );

        $this->get("/retrieve/{$code}", [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => $home->inertiaPage()['version'],
            'X-Requested-With' => 'XMLHttpRequest',
        ])->assertOk()
            ->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'retrieve')
            ->assertJsonPath('props.message', 'Bonjour')
            ->assertJsonPath('props.files', []);
    }

    public function test_message_is_encrypted_and_retrievable_with_or_without_the_hyphen(): void
    {
        $message = 'Bonjour <xDrop>';
        $code = $this->upload(['message' => $message]);

        $this->assertMatchesRegularExpression('/^[2-9A-HJ-NP-Z]{3}-[2-9A-HJ-NP-Z]{3}$/', $code);
        $this->assertDatabaseMissing('transfers', ['content' => $message]);

        foreach ([$code, strtolower(str_replace('-', '', $code))] as $input) {
            $this->get("/retrieve/{$input}")->assertOk()->assertInertia(fn (Assert $page) => $page
                ->component('retrieve')
                ->where('message', $message)
            );
        }
    }

    public function test_uploaded_file_has_a_temporary_download_link(): void
    {
        $this->freezeTime();
        $disk = Storage::fake();
        $file = UploadedFile::fake()->createWithContent('notes.txt', 'Hello');

        $code = $this->upload(['files' => [$file]]);
        $transfer = Transfer::where('code', $code)->sole();
        $disk->assertExists($transfer->content, 'Hello');
        $download = "/retrieve/{$code}/download/{$transfer->id}";
        $this->get("/retrieve/{$code}", ['X-Requested-With' => 'XMLHttpRequest'])->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('retrieve')
                ->where('files.0', ['name' => 'notes.txt', 'size' => 5, 'url' => url($download)])
                ->where('message', null)
            )
            ->assertDontSee($transfer->content);
        $this->get($download)
            ->assertRedirect($disk->temporaryUrl($transfer->content, now()->addMinutes(5)));
    }

    public function test_cleanup_expires_messages_and_files_after_an_hour(): void
    {
        $disk = Storage::fake();
        $code = $this->upload([
            'message' => 'Bonjour',
            'files' => [UploadedFile::fake()->create('notes.txt')],
        ]);

        $this->travel(59)->minutes();
        $this->artisan('schedule:run')->assertSuccessful();
        $this->get("/retrieve/{$code}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->where('message', 'Bonjour')
            ->where('files.0.name', 'notes.txt')
        );

        $this->travel(2)->minutes();
        $this->artisan('schedule:run')->assertSuccessful();

        $this->get("/retrieve/{$code}")->assertNotFound();
        $disk->assertDirectoryEmpty('files');
    }

    public function test_incomplete_transfer_is_rejected_before_storage(): void
    {
        $disk = Storage::fake();

        $this->from('/')->post('/upload', [
            'file_count' => 2,
            'files' => [UploadedFile::fake()->create('notes.txt')],
            'message' => 'Deux documents',
        ])->assertSessionHasErrors('files');

        $this->assertDatabaseCount('transfers', 0);
        $disk->assertDirectoryEmpty('files');
    }

    public function test_empty_upload_is_rejected(): void
    {
        $this->from('/')->post('/upload')->assertRedirect('/')->assertSessionHasErrors('message');
    }

    public function test_uploads_are_limited_to_five_per_minute_per_ip(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->post('/upload', ['message' => 'Bonjour'])->assertRedirect('/');
        }

        $this->post('/upload', ['message' => 'Bonjour'])->assertTooManyRequests();
        $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.1'])
            ->post('/upload', ['message' => 'Bonjour'])->assertRedirect('/');
    }

    public function test_only_unknown_codes_count_toward_the_retrieval_limit_per_ip(): void
    {
        $this->freezeTime();
        $code = $this->upload(['message' => 'Bonjour']);

        for ($i = 0; $i < 5; $i++) {
            $this->get("/retrieve/{$code}")->assertOk();
            $this->get("/retrieve/ABC-00{$i}")->assertNotFound();
        }

        $this->get("/retrieve/{$code}")->assertTooManyRequests()->assertHeader('Retry-After', '60');
        $this->post('/upload', ['message' => 'Merci'])->assertRedirect('/');
        $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.1'])->get("/retrieve/{$code}")->assertOk();

        $this->travel(1)->minute();
        $this->withServerVariables(['REMOTE_ADDR' => '127.0.0.1'])->get("/retrieve/{$code}")->assertOk();
    }

    public function test_downloads_have_their_own_limit_per_ip(): void
    {
        Storage::fake();
        $code = $this->upload(['files' => [UploadedFile::fake()->create('notes.txt')]]);
        $download = "/retrieve/{$code}/download/".Transfer::sole()->id;

        for ($i = 0; $i < 60; $i++) {
            $this->get($download)->assertRedirect();
        }

        $this->get($download)->assertTooManyRequests();
        $this->get("/retrieve/{$code}")->assertOk();
        $this->post('/upload', ['message' => 'Merci'])->assertRedirect('/');
        $this->withServerVariables(['REMOTE_ADDR' => '192.0.2.1'])->get($download)->assertRedirect();
    }

    private function upload(array $data): string
    {
        $this->post('/upload', $data)->assertRedirect('/');

        return $this->get('/')->inertiaPage()['flash']['code'];
    }
}
