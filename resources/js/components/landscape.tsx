import { useEffect, useRef } from 'react';

export function Landscape() {
    const scene = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const motion = window.matchMedia(
            '(prefers-reduced-motion: no-preference) and (pointer:fine)',
        );

        function followPointer(event: PointerEvent) {
            if (!motion.matches) return;

            scene.current?.style.setProperty(
                '--x',
                String(event.clientX / window.innerWidth - 0.5),
            );
            scene.current?.style.setProperty(
                '--y',
                String(event.clientY / window.innerHeight - 0.5),
            );
        }

        window.addEventListener('pointermove', followPointer);

        return () => window.removeEventListener('pointermove', followPointer);
    }, []);

    return (
        <div
            ref={scene}
            className="pointer-events-none fixed inset-0 -z-10 overflow-clip bg-sky-600 [--x:0] [--y:0] after:absolute after:inset-0 after:bg-linear-[180deg,#10386a26,transparent_26%,transparent_84%,#18396719]"
            aria-hidden="true"
        >
            <div className="absolute -inset-[1.6%] ease-out *:absolute *:inset-0 *:size-full *:object-cover *:object-[72%_center] motion-safe:translate-x-[calc(var(--x)*-1.6%)] motion-safe:translate-y-[calc(var(--y)*-1.6%)] motion-safe:transition-transform motion-safe:duration-1600 md:*:object-[68%_center]">
                <img src="/images/coast.webp" alt="" />
                <img
                    src="/images/coast.webp"
                    alt=""
                    className="mask-b-from-15% mask-b-to-28% motion-safe:animate-drift"
                />
            </div>
            <div className="absolute top-[24%] left-0 w-[clamp(140px,16vw,350px)] motion-safe:animate-glide motion-reduce:hidden md:top-[14%]">
                <svg width="0" height="0">
                    <defs>
                        <linearGradient
                            id="wing-tip"
                            gradientUnits="userSpaceOnUse"
                            x1="0"
                            x2="120"
                        >
                            <stop stopColor="#355b8a" />
                            <stop offset=".14" stopColor="#fff" />
                            <stop offset=".54" stopColor="#fff" />
                            <stop offset=".88" stopColor="#e4f0ff" />
                            <stop offset="1" stopColor="#416391" />
                        </linearGradient>
                    </defs>
                </svg>
                <Gull />
                <Gull />
            </div>
            <PaperPlane />
            <div className="absolute -right-[21%] -bottom-[2%] w-75 ease-out motion-safe:translate-x-[calc(var(--x)*-74px)] motion-safe:translate-y-[calc(var(--y)*-44px)] motion-safe:transition-transform motion-safe:duration-900 md:-right-[3%] md:-bottom-[4%] md:w-[clamp(380px,37vw,830px)]">
                <img
                    className="w-full origin-[68%_100%] blur-[1.7px] motion-safe:animate-wind"
                    src="/images/wildflowers.webp"
                    alt=""
                />
            </div>
        </div>
    );
}

function Gull() {
    return (
        <svg
            viewBox="0 0 120 52"
            className="absolute w-[28%] animate-bank overflow-visible last:top-[clamp(14px,1.9vw,38px)] last:-left-[28%] last:w-[21%] last:[animation-delay:-4s] last:*:[animation-delay:-2.2s] last:*:[animation-duration:5.4s]"
        >
            <path
                className="animate-far-beat"
                fill="url(#wing-tip)"
                d="M56 33 Q77 8 85 12 Q101 18 119 13 Q109 22 86 19 Q80 19 64 36Z"
            />
            <path fill="#d0e4fa" d="M43 40L55 32Q65 26 71 30L68 34Q64 39 55 38L42 42Z" />
            <path fill="white" d="M47 36L59 30Q69 23 72 29L71 31L62 34Z" />
            <path fill="#f3b44a" d="M71 29L79 31L71 32Z" />
            <path
                className="animate-near-beat"
                fill="url(#wing-tip)"
                d="M63 34 Q45 10 34 14 Q18 18 1 16 Q12 23 34 21 Q42 20 52 36Z"
            />
        </svg>
    );
}

function PaperPlane() {
    return (
        <svg
            className="absolute top-[7%] left-0 w-[min(74vw,44svh)] overflow-visible drop-shadow-[0_5px_5px_#14397730] ease-out motion-safe:translate-x-[calc(var(--x)*29px)] motion-safe:translate-y-[calc(var(--y)*17px)] motion-safe:transition-transform motion-safe:duration-1400 md:top-[10%] md:left-[33%] md:w-[min(35vw,720px)] md:[@media(min-aspect-ratio:2/1)]:top-[7%] md:[@media(min-aspect-ratio:2/1)]:w-[30vw]"
            viewBox="0 0 640 320"
            fill="none"
        >
            <defs>
                <linearGradient id="sunlight" x1="0" y1="0" x2=".8" y2="1">
                    <stop stopColor="#fffef2" />
                    <stop offset=".52" stopColor="#ffffff" />
                    <stop offset="1" stopColor="#bbd8fb" />
                </linearGradient>
                <linearGradient id="fold" x1="0" y1="1" x2="1" y2="0">
                    <stop stopColor="#477bc1" />
                    <stop offset=".28" stopColor="#95bef5" />
                    <stop offset="1" stopColor="#ddefff" />
                </linearGradient>
            </defs>
            <path
                className="opacity-85 motion-safe:animate-trail"
                d="M-50 267C135 231 167 145 277 151C384 157 320 257 258 214C193 169 366 134 508 69"
                stroke="white"
                strokeWidth="2.6"
                strokeDasharray="7 11"
                strokeLinecap="round"
            />
            <g className="origin-[526px_75px] motion-safe:animate-soar motion-safe:group-has-data-sent/scene:animate-launch">
                <path fill="url(#fold)" d="M509 74L620 11L518 112Z" />
                <path fill="#385a98" d="M518 112L530 78L620 11Z" />
                <path fill="url(#sunlight)" d="M457 47L620 11L509 75Z" />
                <path fill="#759bcd" d="M457 47L509 75L509 77L458 49Z" />
                <path fill="url(#sunlight)" d="M526 80L620 11L581 124Z" />
                <path fill="#9abce5" d="M526 80L581 124L580 126L525 82Z" />
                <path stroke="white" strokeWidth="1.5" d="M510 74L618 12L527 80L580 123" />
                <path fill="#bad5fa" d="M509 75L518 112L524 82L617 13Z" />
                <path fill="#6a95cd" d="M524 82L518 112L530 79L618 12Z" />
            </g>
        </svg>
    );
}
