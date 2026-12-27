<!DOCTYPE html>
<html lang="fr-FR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <x-inertia::head>
        <title>xDrop</title>
    </x-inertia::head>

    @php
        if ($page['component'] === 'retrieve') {
            $description = 'Récupérez votre transfert sans inscription.';
            $image = asset('images/social-transfer.jpg');
            $imageAlt = 'Un transfert vous attend.';
        } else {
            $description = 'Partagez vos fichiers et messages avec un code à 6 caractères, sans inscription ni publicité.';
            $image = asset('images/social-home.jpg');
            $imageAlt = 'Partagez vos fichiers avec un code.';
        }
    @endphp

    <meta name="description" content="{{ $description }}">

    <!-- Favicon -->
    <link rel="apple-touch-icon" sizes="180x180" href="{{ asset('/apple-touch-icon.png') }}">
    <link rel="icon" type="image/png" sizes="32x32" href="{{ asset('/favicon-32x32.png') }}">
    <link rel="icon" type="image/png" sizes="16x16" href="{{ asset('/favicon-16x16.png') }}">
    <link rel="manifest" href="{{ asset('/site.webmanifest') }}">
    <link rel="mask-icon" href="{{ asset('/safari-pinned-tab.svg') }}" color="#171717">
    <meta name="apple-mobile-web-app-title" content="xDrop">
    <meta name="application-name" content="xDrop">
    <meta name="msapplication-TileColor" content="#ffffff">
    <meta name="theme-color" content="#34b7ec">

    <!-- Open Graph -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="{{ url()->current() }}">
    <meta property="og:title" content="xDrop">
    <meta property="og:description" content="{{ $description }}">
    <meta property="og:image" content="{{ $image }}">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="{{ $imageAlt }}">

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="xDrop">
    <meta name="twitter:description" content="{{ $description }}">
    <meta name="twitter:image" content="{{ $image }}">
    <meta name="twitter:image:alt" content="{{ $imageAlt }}">

    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
</head>
<body class="bg-muted antialiased">
    <x-inertia::app />

@production
    <script async defer data-website-id="2927cb9d-7c65-40b9-8a7c-9548cb26e960" src="https://umami.gregory-gerard.dev:81/630abdb504d2a.js"></script>
@endproduction
</body>
</html>
