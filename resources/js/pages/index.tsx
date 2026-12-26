import { ArrowDown02Icon, ArrowUp02Icon, Edit02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon as Icon } from '@hugeicons/react';
import { router, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

import * as FilePicker from '@/components/file-picker';
import { useLandscape } from '@/components/landscape';
import { RetrieveForm } from '@/components/retrieve-form';
import { Button } from '@/components/ui/button';
import * as Tabs from '@/components/ui/tabs';
import { UploadForm, type UploadData } from '@/components/upload-form';
import { UploadResult } from '@/components/upload-result';

export default function Index({ maxFiles }: { maxFiles: number }) {
    const landscape = useLandscape();
    const { code } = usePage().flash;
    const upload = useForm<UploadData>(() => ({ files: [], message: '' }));
    const [editing, setEditing] = useState(false);

    function reset() {
        landscape.reset();
        upload.resetAndClearErrors();
        setEditing(false);

        if (typeof code === 'number') router.flash('code', null);
    }

    function addFiles(files: File[]) {
        upload.clearErrors();
        upload.setData((current) => ({ ...current, files: [...current.files, ...files] }));
        setEditing(true);
    }

    if (typeof code === 'number') {
        return <UploadResult code={code} data={upload.data} onReset={reset} />;
    }

    return (
        <FilePicker.Root onFiles={addFiles} disabled={upload.processing}>
            {editing ? (
                <UploadForm maxFiles={maxFiles} form={upload} onReset={reset} />
            ) : (
                <Tabs.Root defaultValue="send" className="min-h-104 gap-0 md:min-h-112">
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
                            onClick={() => setEditing(true)}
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
