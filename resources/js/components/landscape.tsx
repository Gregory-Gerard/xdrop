import { useRender } from '@base-ui/react/use-render';
import { cn } from 'cn';
import {
    createContext,
    use,
    useEffect,
    useMemo,
    useReducer,
    useRef,
    useState,
    type ComponentProps,
    type ReactNode,
} from 'react';

type Scene = 'idle' | 'drag' | 'drop' | 'send';
type Playback = { scene: Scene; id: number };

export function Landscape({ enabled, children }: { enabled: boolean; children: ReactNode }) {
    const image = useRef<HTMLImageElement>(null);
    const [imageReady, setImageReady] = useState(false);
    const { requested, controls } = usePlayback();

    useEffect(() => {
        if (!enabled && requested.scene !== 'idle') controls.reset();
    }, [enabled, requested.scene, controls]);

    useEffect(() => {
        function markImageReady() {
            setImageReady(true);
        }

        image
            .current!.decode()
            .then(
                () => requestAnimationFrame(() => requestAnimationFrame(markImageReady)),
                markImageReady,
            );
    }, []);

    return (
        <LandscapeContext value={controls}>
            <div
                className="pointer-events-none fixed inset-0 -z-10 overflow-clip"
                aria-hidden="true"
            >
                <picture>
                    <source srcSet="/images/coast-still.avif" type="image/avif" />
                    <LandscapeLayer
                        render={
                            <img
                                ref={image}
                                src="/images/coast-still.webp"
                                alt=""
                                fetchPriority="high"
                            />
                        }
                    />
                </picture>
                {enabled && imageReady && <Player requested={requested} />}
            </div>
            {children}
        </LandscapeContext>
    );
}

function usePlayback() {
    const [requested, dispatch] = useReducer(nextPlayback, { scene: 'idle', id: 0 });

    const controls = useMemo(
        () => ({
            startDrag: () => dispatch('drag'),
            endDrag: () => dispatch('leave'),
            drop: () => dispatch('drop'),
            send: () => dispatch('send'),
            reset: () => dispatch('idle'),
        }),
        [],
    );

    return { requested, controls };
}

function nextPlayback(current: Playback, event: Scene | 'leave'): Playback {
    if (event === 'leave' && current.scene !== 'drag') return current;
    if (event === 'idle' && current.scene === 'idle') return current;

    return { scene: event === 'leave' ? 'idle' : event, id: current.id + 1 };
}

function LandscapeLayer({
    render,
    className,
    children,
}: {
    render: useRender.RenderProp;
    className?: string;
    children?: ReactNode;
}) {
    return useRender({
        render,
        props: {
            className: cn(
                'absolute inset-0 size-full object-cover object-[72%_center] md:object-[68%_center]',
                className,
            ),
            children,
        },
    });
}

function Player({ requested }: { requested: Playback }) {
    const { reset } = useLandscape();
    const [visible, setVisible] = useState<Playback | null>(null);
    const [fadingIn, setFadingIn] = useState<Playback | null>(null);
    const [gullsFlying, setGullsFlying] = useState(false);
    const next = fadingIn ?? requested;
    const clips = visible && visible !== next ? [visible, next] : [next];
    const hovering = next.scene === 'drag' || visible?.scene === 'drag';

    function show(clip: Playback) {
        setVisible(clip);
        setFadingIn(null);
        if (clip.scene === 'drag') setGullsFlying(true);
        if (clip.scene === 'send') setGullsFlying(false);
    }

    return (
        <>
            {clips
                .filter((clip) => clip.scene !== 'drag')
                .map((clip) => (
                    <Clip
                        key={clip.id}
                        scene={clip.scene}
                        onAnimationStart={() => setFadingIn(clip)}
                        onVisible={() => show(clip)}
                        onEnded={requested === clip ? reset : undefined}
                        transition={
                            visible?.scene === 'drag' && clip.scene !== 'send' ? 'mask' : 'fade'
                        }
                        className={cn(gullsFlying && clip.scene === 'send' && 'z-10')}
                    />
                ))}
            {(hovering || gullsFlying) && (
                <GullFlight
                    hovering={hovering}
                    onAnimationStart={() => setFadingIn(next)}
                    onVisible={() => {
                        if (next.scene === 'drag') show(next);
                    }}
                    onFinish={() => setGullsFlying(false)}
                />
            )}
        </>
    );
}

function GullFlight({
    hovering,
    onAnimationStart,
    onVisible,
    onFinish,
}: {
    hovering: boolean;
    onAnimationStart: () => void;
    onVisible: () => void;
    onFinish: () => void;
}) {
    const ref = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        if (hovering) return;

        const video = ref.current!;
        const remaining = (video.duration - video.currentTime) * 1000;
        const duration = Math.min(120, remaining);
        const fade = video.animate([{ opacity: 1 }, { opacity: 0 }], {
            delay: remaining - duration,
            duration,
            fill: 'forwards',
        });

        return () => fade.cancel();
    }, [hovering]);

    return (
        <Clip
            ref={ref}
            scene="drag"
            loop={hovering}
            className={cn(
                'mask-[linear-gradient(black_38%,rgb(0_0_0/var(--meadow))_46%)] mask-size-[100%_max(100%,56.25vw)] mask-center transition-[--meadow] duration-300',
                !hovering && '[--meadow:0]',
            )}
            onAnimationStart={onAnimationStart}
            onVisible={onVisible}
            onTransitionEnd={() => {
                if (hovering) onVisible();
            }}
            onEnded={onFinish}
        />
    );
}

type ClipProps = ComponentProps<'video'> & {
    scene: Scene;
    transition?: 'mask' | 'fade';
    onVisible: () => void;
};

function Clip({ scene, transition, onVisible, className, ...props }: ClipProps) {
    const [phase, setPhase] = useState<'loading' | 'fading' | 'visible'>('loading');

    function reveal() {
        setPhase('visible');
        onVisible();
    }

    function startTransition(video: HTMLVideoElement) {
        if (phase !== 'loading') return;

        video.requestVideoFrameCallback(() => {
            if (transition === 'mask') reveal();
            else setPhase('fading');
        });
    }

    return (
        <LandscapeLayer
            render={
                <video
                    autoPlay
                    muted
                    playsInline
                    loop={scene === 'idle'}
                    onPlaying={(event) => startTransition(event.currentTarget)}
                    onAnimationEnd={reveal}
                    {...props}
                />
            }
            className={cn(
                phase === 'loading' && 'opacity-0',
                phase === 'fading' && 'animate-in duration-300 fade-in',
                className,
            )}
        >
            <source src={`/videos/av1/${scene}.mp4`} type="video/mp4; codecs=av01.0.13M.08" />
            <source src={`/videos/${scene}.mp4`} type="video/mp4" />
        </LandscapeLayer>
    );
}

export function useLandscape() {
    return use(LandscapeContext)!;
}

const LandscapeContext = createContext<ReturnType<typeof usePlayback>['controls'] | null>(null);
