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

    public function test_inertia_retrieves_the_message_with_the_flashed_code(): void
    {
        $response = $this->post('/upload', ['message' => 'Bonjour'], ['X-Inertia' => 'true']);
        $code = (int) Transfer::sole()->code;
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

    public function test_message_is_encrypted_and_retrievable_by_its_four_digit_code(): void
    {
        $message = 'Bonjour <xDrop>';
        $code = $this->upload(['message' => $message]);

        $this->assertMatchesRegularExpression('/^[1-9][0-9]{3}$/', (string) $code);
        $this->assertDatabaseMissing('transfers', ['content' => $message]);
        $this->get("/retrieve/{$code}")->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('retrieve')
            ->where('message', $message)
        );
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

    public function test_unknown_code_returns_404(): void
    {
        $this->get('/retrieve/1234')->assertNotFound();
    }

    private function upload(array $data): int
    {
        $this->post('/upload', $data)->assertRedirect('/');

        return $this->get('/')->inertiaPage()['flash']['code'];
    }
}
