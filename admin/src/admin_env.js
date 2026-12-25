

global.is_local = /localhost|192\.168\./.test(window.location.host) ? 1 : 0;

// Overridable per machine via REACT_APP_API_PORT / REACT_APP_MULTER_PORT in
// .env.local (gitignored) - avoids collisions with e.g. a local SSH tunnel
// bound to the default ports.
let API_PORT = process.env.REACT_APP_API_PORT || 6057;
let local = 'http://' + window.location.hostname + ':' + API_PORT;
let isAqa = /aqa\./gi.test(window.location.hostname)
let isKedu = /itkedu\./gi.test(window.location.hostname)
// let local = 'http://212.8.247.141:6057'
// local = 'https://api-razvitie.itrum.ru'
local = 'http://localhost:' + API_PORT

let isDemo = window.location.href.indexOf('demo.') > -1;
let isAcademy = window.location.href.indexOf('itk.academy') > -1;
// Домен стейджинга (staging-app.itk.academy) сам по себе попал бы под isAcademy ниже и
// молча стучался бы не в тот сервер — проверяем его первым.
let isStaging = /^staging/i.test(window.location.hostname);
// Прод-хост (portal.itk.academy) тоже содержит "itk.academy" и попал бы под isAcademy —
// проверяем его раньше isAcademy. Бэкенд на проде — тот же itk-platform-en, что и у
// их собственной админки для менторов (просто другой UI: кандидат vs ментор), путь
// туда — /api/v1/ (nginx-инклюд от itk-platform-en, см. inter-ca/deploy/prod-init.sh).
let isProd = /^portal\./i.test(window.location.hostname);

let servers = {
    local: local,
    staging: 'https://staging-api-razvitie.itk.academy',
    prod: window.location.origin + '/api/v1',
    aqa: 'https://aqa-api.javacode.ru',
    demo: 'https://demo-api.itk.academy',
    kedu:  'https://api.itkedu.com',
    def:  'https://api-razvitie.itrum.ru'
}
let Demo =  {
    login: <>
        <img src={'/st/logoSk.svg'} height={25} style={{opacity: .8}}/>
        {/*<div style={{marginTop: '10px'}}></div>*/}
        {/*Портал Развития*/}
    </>,
    main: <img src={'/logos/academy/logo_vert.png'} height={100} />,
}


let logoImgs = {
    def: {
        login: 'Портал развития',
        main: 'Развитие',
    },
    aqa: {
        login: 'Портал Развития',
        main: 'Развитие',
    },
    demo: Demo,
    academy: Demo,
}

let serverKey = global.is_local ? 'local' : isStaging ? 'staging' : isProd ? 'prod' : isDemo ? 'demo' : isAcademy ? 'academy': isAqa ? 'aqa' : isKedu ? 'kedu' : 'def'
if (global?.is_local) {
    // serverKey = 'academy'
    // isDemo = true;
}

// Аплоадер аудио-надиктовок (AudioShort/Player) — свой сервис на каждое окружение,
// т.к. домены разные и live-запись должна писаться не в общий прод-сторедж.
// Статика (уже загруженные файлы) отдаётся отдельно через S3 — сюда не относится.
// prod: /upload/ — multer внутри itk-platform-en (тот же бэкенд, что и /api/v1/,
// см. servers.prod выше), проксируется nginx-инклюдом с /upload/ префиксом.
let videoUploaders = {
    local: 'http://localhost:' + (process.env.REACT_APP_MULTER_PORT || 1111),
    staging: 'https://staging-api-razvitie.itk.academy/uploader',
    prod: window.location.origin + '/upload',
    def: 'https://uploader.itconsult-web.ru',
}

window.env = {
    domain: servers[serverKey] || servers.def,
    // Хэш коммита и время сборки — прокидываются в билд деплой-скриптом (REACT_APP_BUILD_SHA/
    // REACT_APP_BUILD_TIME) для отображения версии на экране логина и в логах при деплое.
    buildSha: process.env.REACT_APP_BUILD_SHA || 'dev',
    buildTime: process.env.REACT_APP_BUILD_TIME || '',
    isDemo,
    isAcademy,
    serverKey,
    logoImg: logoImgs[serverKey] || logoImgs.def,
    RUN_CODE_DOMAIN: 'http://localhost:4988',
    VIDEO_UPLOAD_DOMAIN: 'https://uploader.itconsult-web.ru',
    VIDEO_STATIC_DOMAIN: 'https://static.itconsult-web.ru',
    VIDEO_DOMAIN: videoUploaders[serverKey] || videoUploaders.def,
    // itk-sso: адрес и client_id берутся из runtime env сборки (REACT_APP_SSO_*), как и остальные настройки.
    sso: {
        url: process.env.REACT_APP_SSO_URL || (global.is_local ? 'http://localhost:7545' : ''),
        clientId: process.env.REACT_APP_SSO_CLIENT_ID || 'itk-platform-admin',
    },
    // Добавляем флаг для отключения SSO
    disable_sso: true,
    title: 'Портал развития',
    login_title: 'Портал развития',
    // login_title: 'Interview Portal',
    wo_token: false,
    redirect_after_login: '/admin/users',
    woTableSelect: true,
    nameFn: null
}

