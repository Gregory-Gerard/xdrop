<?php

namespace Tests\Feature;

use App\Models\Transfer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TransferTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_page_displays_the_transfer_form(): void
    {
        $this->get('/')->assertOk()->assertSeeText('Envoyer');
    }

    public function test_message_is_encrypted_and_retrievable_by_its_four_digit_code(): void
    {
        $message = 'Bonjour <xDrop>';
        $code = $this->post('/upload', ['message' => $message])->assertOk()->json('message');

        $this->assertMatchesRegularExpression('/^[1-9][0-9]{3}$/', (string) $code);
        $this->assertDatabaseMissing('transfers', ['content' => $message]);
        $this->getJson("/retrieve/{$code}", ['X-Requested-With' => 'XMLHttpRequest'])
            ->assertOk()
            ->assertJsonPath('data.0.content', $message);
        $this->get("/retrieve/{$code}")->assertOk()->assertSee($message);
    }

    public function test_uploaded_file_has_a_temporary_download_link(): void
    {
        $this->freezeTime();
        $disk = Storage::fake();
        $file = UploadedFile::fake()->createWithContent('notes.txt', 'Hello');

        $code = $this->post('/upload', ['files' => [$file]])->assertOk()->json('message');
        $transfer = Transfer::where('code', $code)->sole();
        $disk->assertExists($transfer->content, 'Hello');
        $download = "/retrieve/{$code}/download/{$transfer->id}";
        $this->get("/retrieve/{$code}")->assertOk()->assertSeeText('notes.txt')->assertSee($download);
        $this->get($download)
            ->assertRedirect($disk->temporaryUrl($transfer->content, now()->addMinutes(5)));
    }

    public function test_cleanup_expires_messages_and_files_after_an_hour(): void
    {
        $disk = Storage::fake();
        $code = $this->post('/upload', [
            'message' => 'Bonjour',
            'files' => [UploadedFile::fake()->create('notes.txt')],
        ])->assertOk()->json('message');

        $this->travel(59)->minutes();
        $this->artisan('schedule:run')->assertSuccessful();
        $this->get("/retrieve/{$code}")->assertOk()->assertSeeTextInOrder(['Bonjour', 'notes.txt']);

        $this->travel(2)->minutes();
        $this->artisan('schedule:run')->assertSuccessful();

        $this->get("/retrieve/{$code}")->assertNotFound();
        $disk->assertDirectoryEmpty('files');
    }

    public function test_empty_upload_is_rejected(): void
    {
        $this->postJson('/upload')->assertUnprocessable()->assertJsonValidationErrors('message');
    }

    public function test_unknown_code_returns_404(): void
    {
        $this->get('/retrieve/1234')->assertNotFound();
    }
}
