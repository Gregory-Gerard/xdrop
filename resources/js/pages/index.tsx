import { ArrowDown02Icon, ArrowUp02Icon, Edit02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import * as FilePicker from '@/components/file-picker';
import { useLandscape } from '@/components/landscape';
import { RetrieveForm } from '@/components/retrieve-form';
import { Button } from '@/components/ui/button';
import * as Tabs from '@/components/ui/tabs';
import { UploadForm } from '@/components/upload-form';
import { UploadResult } from '@/components/upload-result';
import { useUpload } from '@/hooks/use-upload';

export default function Index({ maxFiles }: { maxFiles: number }) {
    const landscape = useLandscape();
    const { url, flash } = usePage();
    const upload = useUpload();
    const { form } = upload;
    const [panel, setPanel] = useState<'send' | 'receive' | 'edit'>(() =>
        new URL(url, location.origin).searchParams.get('tab') === 'receive' ? 'receive' : 'send',
    );

    function reset() {
        landscape.reset();
        form.resetAndClearErrors();
        setPanel('send');

        if (typeof flash.code === 'string') router.flash('code', null);
    }

    function addFiles(files: File[]) {
        form.clearErrors();
        form.setData((current) => ({ ...current, files: [...current.files, ...files] }));
        setPanel('edit');
    }

    if (typeof flash.code === 'string') {
        return <UploadResult code={flash.code} data={form.data} onReset={reset} />;
    }

    return (
        <FilePicker.Root
            onFiles={addFiles}
            disabled={upload.processing}
            onError={(message) => {
                form.clearErrors();
                form.setError('files', message);
                setPanel('edit');
            }}
        >
            {panel === 'edit' ? (
                <UploadForm maxFiles={maxFiles} upload={upload} onReset={reset} />
            ) : (
                <Tabs.Root
                    value={panel}
                    onValueChange={setPanel}
                    className="min-h-104 gap-0 md:min-h-112"
                >
                    <Tabs.List className="w-full" aria-label="Transfert">
                        <Tabs.Indicator />
                        <Tabs.Trigger value="send">
                            <Icon icon={ArrowUp02Icon} size={18} />
                            Envoyer
                        </Tabs.Trigger>
                        <Tabs.Trigger value="receive">
                            <Icon icon={ArrowDown02Icon} size={18} />
                            Recevoir
                        </Tabs.Trigger>
                    </Tabs.List>
                    <Tabs.Content
                        tabIndex={-1}
                        value="send"
                        className="flex flex-col items-center px-2 pt-1"
                    >
                        <FilePicker.DropZone maxFiles={maxFiles} />
                        <Button
                            variant="ghost"
                            size="lg"
                            className="mt-2"
                            onClick={() => setPanel('edit')}
                        >
                            <Icon icon={Edit02Icon} />
                            Écrire un message
                        </Button>
                    </Tabs.Content>
                    <Tabs.Content tabIndex={-1} value="receive" className="grid">
                        <RetrieveForm />
                    </Tabs.Content>
                </Tabs.Root>
            )}
        </FilePicker.Root>
    );
}
