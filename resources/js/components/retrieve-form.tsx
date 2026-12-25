import { Download01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { router } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useState, type SubmitEvent } from 'react';

import { Button } from '@/components/ui/button';
import * as Card from '@/components/ui/card';
import * as InputOTP from '@/components/ui/input-otp';

const retrievalError = 'Impossible de récupérer le transfert. Réessayez.';

export function RetrieveForm({ disabled }: { disabled: boolean }) {
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [retrieving, setRetrieving] = useState(false);

    function updateCode(value: string) {
        setCode(value);
        setError('');
    }

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (code.length !== 4) {
            setError('Saisissez les 4 chiffres du code.');
            return;
        }

        setError('');
        router.get(
            `retrieve/${code}`,
            {},
            {
                onStart: () => setRetrieving(true),
                onFinish: () => setRetrieving(false),
                onHttpException({ status }) {
                    if (status === 404) setError('Transfert introuvable ou expiré.');
                    else if (status === 429)
                        setError('Trop de tentatives. Réessayez dans une minute.');
                    else setError(retrievalError);
                    return false;
                },
                onNetworkError() {
                    setError(retrievalError);
                    return false;
                },
            },
        );
    }

    return (
        <Card.Root render={<form onSubmit={submit} />}>
            <Card.Header>
                <Card.Title>Récupérer un transfert</Card.Title>
            </Card.Header>
            <Card.Content className="flex flex-col items-center gap-3">
                <InputOTP.Root
                    maxLength={4}
                    pattern={REGEXP_ONLY_DIGITS}
                    aria-label="Code à 4 chiffres"
                    disabled={disabled || retrieving}
                    value={code}
                    onChange={updateCode}
                    onPasteCapture={(event) => {
                        const value = event.clipboardData.getData('text').trim();
                        if (!/^\d{4}$/.test(value)) return;
                        event.preventDefault();
                        event.stopPropagation();
                        updateCode(value);
                    }}
                >
                    <InputOTP.Group className="gap-2">
                        {[0, 1, 2, 3].map((index) => (
                            <InputOTP.Slot
                                key={index}
                                index={index}
                                className="size-10 rounded-md border text-lg tabular-nums sm:size-11"
                            />
                        ))}
                    </InputOTP.Group>
                </InputOTP.Root>
                <Button
                    type="submit"
                    disabled={disabled || retrieving}
                    variant="outline"
                    size="lg"
                    className="umami--click--retrieve w-full"
                >
                    <HugeiconsIcon icon={Download01Icon} />
                    Récupérer
                </Button>
                {error && (
                    <p role="alert" className="w-full text-destructive">
                        {error}
                    </p>
                )}
            </Card.Content>
        </Card.Root>
    );
}
