import { router, useForm, usePage } from '@inertiajs/react';

import { RetrieveForm } from '@/components/retrieve-form';
import { UploadForm, type UploadData } from '@/components/upload-form';
import { UploadResult } from '@/components/upload-result';

export default function Index() {
    const { code } = usePage().flash;
    const upload = useForm<UploadData>({ files: [], message: '' });

    return (
        <>
            {typeof code === 'number' ? (
                <UploadResult code={code} onReset={() => router.flash('code', null)} />
            ) : (
                <UploadForm form={upload} />
            )}
            <RetrieveForm disabled={upload.processing} />
        </>
    );
}
