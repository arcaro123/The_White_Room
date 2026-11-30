# Guia de continguts — The White Room
## Àudio original autoritzat
El repositori no inclou cap fragment d'anime. Cal disposar del permís de distribució corresponent. No extreure àudio de plataformes de streaming ni publicar fitxers sense permís.
- assets/audio/openings/ — primers 5 segons del tema
- assets/audio/endings/ — primers 5 segons del tema final
- assets/audio/laughs/ — rialles
- assets/audio/scenes/ — escenes
- assets/audio/sounds/ — sons
Formats MP3, OGG, WAV, M4A, OPUS; màxim 30 segons, 8 MB. Openings/endings: almenys 5 segons començant a l'inici real del tema. Fitxers amb noms ASCII, sense espais. El reproductor normalitza RMS i limita pics, sense garantir volum perceptiu idèntic.

A arcade-audio.js, les categories són opening, ending, laugh, scene, sound. Cada entrada ha de tenir id, level (1/2/3), q, answer, wrong (3 respostes diferents), explanation, audioFile (camí relatiu), audioAuthorized: true, source (referència concreta), license (permís verificat). Per a opening/ending, answer i wrong han de ser els títols exactes de quiz-bank.js. No marcar audioAuthorized si no hi ha permís. Cada nivell exigeix 4, 5 o 6 fragments diferents, respectivament. Mixt prioritza tots dos tipus quan hi són. Es comproven la descàrrega, descodificació i durada abans d'iniciar; no s'activa cap qüestió falsa.

## Imatges
assets/images/questions/ — fotogrames amb permís, no gràfics ni pistes que revelin la resposta.
question-images.js associa l'ID exacte de pregunta amb {url,source}; també accepta una URL HTTPS d'una imatge que tingui permís per mostrar-se. No hi ha entrades fictícies. El joc prioritza fotograma específic, panoràmica d'AniList, portada i Jikan, i amaga les imatges fallides. Fonts de catàleg: https://docs.anilist.co/reference/object/media i https://api.jikan.moe/v4. Les referències prèvies no s'han verificat individualment.
