import { Download01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { router } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS_AND_CHARS } from 'input-otp';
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
        setCode(value.toUpperCase());
        setError('');
    }

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (code.length !== 6) {
            setError('Saisissez les 6 caractères du code.');
            return;
        }

        if (/[01IO]/.test(code)) {
            setError('Les codes ne contiennent ni 0, ni 1, ni I, ni O.');
            return;
        }

        setError('');
        router.get(
            `retrieve/${code.slice(0, 3)}-${code.slice(3)}`,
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
                <p className="mt-2 text-muted-foreground">6 caractères · Valable 1 h</p>
            </div>
            <InputOTP.Root
                maxLength={6}
                inputMode="text"
                autoCapitalize="characters"
                autoCorrect="off"
                pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
                aria-label="Code à 6 caractères"
                containerClassName="my-2 w-full"
                disabled={retrieving}
                value={code}
                onChange={updateCode}
                onPasteCapture={(event) => {
                    const value = event.clipboardData.getData('text').replace(/[\s-]/g, '');

                    event.preventDefault();
                    event.stopPropagation();

                    if (/^[a-z0-9]{6}$/i.test(value)) updateCode(value);
                }}
            >
                <Transfer.Code>
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                        <InputOTP.Slot key={index} index={index} />
                    ))}
                </Transfer.Code>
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
