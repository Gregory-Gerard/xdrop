import { Download01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { router } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useState, type SubmitEvent } from 'react';

import * as Transfer from '@/components/transfer';
import * as Alert from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import * as Card from '@/components/ui/card';
import * as InputOTP from '@/components/ui/input-otp';

export function RetrieveForm() {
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
                    if (status === 404) {
                        setCode('');
                        setError('Transfert introuvable ou expiré.');
                    } else if (status === 429)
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
        <Transfer.Form onSubmit={submit}>
            <HugeiconsIcon className="mx-auto text-primary" icon={Download01Icon} size={44} />
            <div>
                <Card.Title>Entrez votre code</Card.Title>
                <p className="mt-2 text-muted-foreground">
                    Un code à quatre chiffres, valable une heure.
                </p>
            </div>
            <InputOTP.Root
                maxLength={4}
                pattern={REGEXP_ONLY_DIGITS}
                aria-label="Code à 4 chiffres"
                disabled={retrieving}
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
                <InputOTP.Group className="mx-auto my-2 gap-2">
                    {[0, 1, 2, 3].map((index) => (
                        <InputOTP.Slot key={index} index={index} />
                    ))}
                </InputOTP.Group>
            </InputOTP.Root>
            <Button
                type="submit"
                disabled={retrieving}
                size="xl"
                className="umami--click--retrieve"
            >
                <HugeiconsIcon icon={Download01Icon} />
                {retrieving ? 'Récupération…' : 'Récupérer'}
            </Button>
            {error && <Alert.Root variant="destructive">{error}</Alert.Root>}
        </Transfer.Form>
    );
}

const retrievalError = 'Impossible de récupérer le transfert. Réessayez.';
