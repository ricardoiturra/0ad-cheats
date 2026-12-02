# 0 A.D. Cheats

Independent modified edition of [0 A.D.](https://play0ad.com/), originally developed
by Wildfire Games and the 0 A.D. contributors. This edition adds cheats and the Gaia
creative editor. It retains the original credits and licensing notices.

- [Upstream source](https://gitea.wildfiregames.com/0ad/0ad)
- [Upstream revision used as the base](https://gitea.wildfiregames.com/0ad/0ad/commit/3fe95730f84802308ee055aa3e102abe0fcf2561)
- [Licensing details](LICENSE.md)

This repository uses Git LFS for game assets. Install Git LFS before cloning.

## Funcionalidades de esta edición

Activa **Enable Cheats** en los ajustes de la partida. Escribe los comandos en el chat del juego y selecciona las unidades o edificios cuando corresponda. **`cheats`** abre la ayuda dentro de la partida e incluye los trucos de esta edición y los originales.

### Gaia, editor creativo

1. **`gaia`** congela la simulación en partidas locales y abre una vista neutral. **Apply and return** aplica los cambios y devuelve el control al jugador.
2. El catálogo incluye árboles, oro y otros metales, piedra, frutas y bayas, animales, peces, cultivos de trigo, tesoros como Pegaso, ruinas, adornos, unidades y edificios neutrales.
3. El buscador cruza categorías y admite varias palabras, mayúsculas y tildes. El selector muestra los resultados y el panel indica el tipo de recurso cuando corresponde.
4. El recuadro debajo del selector muestra el **modelo 3D real**, centrado sobre pasto. **Show on terrain** permite ver el modelo en el mapa antes de colocarlo. Gíralo con **+**, **−** o arrastrando con el botón derecho.
5. Un clic coloca **1 objeto**. Mantenerlo durante **3 segundos** coloca **100 copias superpuestas**, incluida la primera.
6. **Burst mode** permite pintar al arrastrar con el botón izquierdo y ajustar la separación entre copias. Al mantener el puntero quieto en este modo se coloca una copia cada **0,1 s** hasta **100 por punto en ese trazo**.
7. **Remove** permite marcar recursos, adornos, unidades y edificios neutrales para quitarlos. **Undo** revierte la última edición pendiente antes de aplicar.

![Gaia con el buscador y el modelo de Pegaso sobre pasto](docs/cheats/gaia-modelo.png)

![Modo pincel de Gaia con un roble seleccionado y el control de separación](docs/cheats/gaia-pincel.png)

### Héroes

8. **`saitama`**, **`god`** y **`devil`** transforman unidades propias en tres héroes arqueros a pie con modelos distintos. Cada uno tiene **10 000 puntos de vida**, **50 de alcance base** y admite `range`. Empiezan en postura pasiva al transformar una unidad normal. Puedes pasar de un héroe a otro conservando la postura y los ajustes aplicados. Volver a usar `saitama` sobre Saitama restablece su alcance base.
9. **Saitama** comienza a velocidad normal. Puede construir, reparar y guarecerse. Sus flechas viajan a **50×** la velocidad base. Su aura, de radio **50**, hace que los arqueros propios y aliados cercanos recarguen en **un quinto** del tiempo; su velocidad de marcha sigue siendo la habitual.
10. **Ataque individual de Saitama.** Un clic sobre un objetivo válido ordena un solo ataque. Un impacto puede eliminar al objetivo, incluso si es inmortal, o agotar un recurso de golpe.
11. **Barrido de Saitama.** **Ctrl + clic izquierdo** extiende la orden a objetivos similares dentro del alcance. Los recursos se agrupan por categoría general. Por ejemplo, al elegir un roble, el barrido también puede alcanzar otras especies de árboles. Para unidades, edificios y objetos neutrales se aplica la agrupación por tipo.
12. **Ráfaga de Saitama.** **Ctrl + arrastrar con el botón derecho** dibuja un trayecto para disparar una ráfaga de flechas a lo largo de la línea.
13. **`ghandi on`** cambia a Saitama a curación con flechas y selecciona automáticamente unidades heridas elegibles. **`ghandi off`** vuelve al ataque. Al seleccionarlo, un círculo clásico en el suelo indica el alcance del modo activo.
14. **God** actúa como sanador de tropas propias y aliadas. **Devil** utiliza flechas letales y puede agotar recursos de la misma categoría dentro de su alcance. Ambos tienen recarga acelerada y carecen de capacidad de construcción.

![Saitama seleccionado con el círculo de ataque](docs/cheats/one_punch_hero.png)

| Saitama | God | Devil |
| --- | --- | --- |
| ![Saitama girando](docs/cheats/saitama.gif) | ![God girando](docs/cheats/god.gif) | ![Devil girando](docs/cheats/devil.gif) |
| [Primer plano](docs/cheats/saitama-primer-plano.png) | [Primer plano](docs/cheats/god-primer-plano.png) | [Primer plano](docs/cheats/devil-primer-plano.png) |

**God en cámara lenta y con el zoom al máximo.** La ficha corresponde al soldado seleccionado. God se gira, dispara y lo cura de **60 a 100** de vida a **0,1×** de velocidad de simulación.

![God sana con una flecha al soldado herido](docs/cheats/god-curando.gif)

**Devil contra recursos con el zoom al máximo.** Una orden sobre un árbol inicia el barrido de madera. Se ven desaparecer el roble y los pinos cercanos.

![Devil agota varios árboles dentro del alcance](docs/cheats/devil-recursos.gif)

[Ver el alcance de curación de Saitama](docs/cheats/ghandi.png)

[Barrido de madera antes](docs/cheats/barrido-antes.png) · [Barrido de madera después](docs/cheats/barrido-despues.png) · [Tropa curada por Saitama](docs/cheats/ghandi-curacion.png)

### Unidades, recursos y reparaciones

15. **`inmortal`** conmuta la inmunidad de unidades y edificios seleccionados. La ficha muestra **∞** mientras está activa. Los efectos de muerte forzada incluyen el hundimiento de la nave que transporta a la unidad.
16. **`range N`** multiplica los alcances disponibles de ataque, curación y visión de las tropas o edificios seleccionados. El ataque pasa a cubrir todo el mapa si el multiplicador supera ese alcance.
17. **`speed N`** multiplica desplazamiento, recolección, construcción y reparación, y divide por el mismo factor los tiempos de preparación y recarga del ataque. Pone las unidades afectadas en postura pasiva. La recarga respeta el mínimo de **10 ms** del motor.
18. **`storage N`** multiplica la capacidad de carga de los recolectores seleccionados antes de descargar en un almacén y los pone en postura pasiva. Los tres comandos numéricos aceptan enteros del **1 al 1000**, escritos como `speed 5`, `storage 50` o `range 100`.
19. **`repair crew`** activa la reparación automática del edificio, torre, puerta, tramo de muralla o unidad de asedio que aloja a la tripulación elegible. Admite infantería humana, incluidos los arqueros de élite sin clase trabajador. La tripulación guarnecida repara su propio alojamiento.
20. **Reparación en campo.** Selecciona infantería elegible y escribe `repair crew`. Los trabajadores y constructores reparan estructuras propias en un radio de **30**, la infantería restante en **50** y Saitama en **100**. Caballería y elefantes quedan fuera de la tripulación. Saitama ayuda a reparar su alojamiento cuando está guarnecido. **`gift from the gods`** también habilita la reparación automática.

**Saitama con `range 2`.** Con la cámara fija, el círculo pasa de **50** a **100** de radio.

![Comparación del alcance base y el alcance duplicado de Saitama](docs/cheats/saitama-range-2.gif)

[Ver la ficha de vida infinita](docs/cheats/inmortal-rango.png)

[Fortaleza dañada con arquera guarnecida](docs/cheats/repair-antes.png) · [La misma fortaleza con vida recuperada](docs/cheats/repair-despues.png)

### Aves kamikaze

21. **`kamikaze`** lanza aves desde un edificio propio seleccionado. Con bandera de salida dispara **3 aves** sin parámetros, con **3 segundos de juego** entre salidas. Las aves van en picada hacia la bandera, que también puede señalar un recurso o una unidad de Gaia.
22. Con bandera, cada impacto daña en un radio de **50**. Los edificios cercanos pierden **33 %** de su vida máxima por impacto y las tropas **25 %**, incluidas las propias y aliadas. Tres impactos dejan a una tropa inicialmente sana al **25 %**. Un impacto directo puede destruir su objetivo y el área también afecta recursos y tesoros.
23. Sin bandera, sale **un ave** que destruye el edificio de origen y los objetivos dentro de **50**. El impacto produce una explosión, un anillo de fuego y llamas temporales en el interior. El cuerpo del ave desaparece con las llamas.

![El ave kamikaze se lanza hacia la bandera y el impacto prende fuego al terreno](docs/cheats/picada-kamikaze-centrada.gif)

[Vista del anillo de fuego en el ataque sin bandera](docs/cheats/kamikaze-fuego.png)

### Interfaz y ajustes de partida

24. **Velocidad de juego.** El selector incluye **Rapid (2×)**, **Super Fast (5×)** y **Extremely Fast (10×)**.
25. **Zoom más cercano.** El límite de acercamiento de la cámara pasa de **50** a **33,33**, lo que permite cerca de un **50 %** más de acercamiento.
26. **Controles y estabilidad.** Ctrl se puede mantener durante las acciones especiales de Saitama. Shift sigue disponible para encolar órdenes. Esta edición corrige la gestión del cursor al entrar y salir de Gaia y utiliza cálculos de movimiento que admiten multiplicadores altos sin desbordar el cálculo de aceleración.

[Zoom con el límite anterior de 50](docs/cheats/zoom-original.png) · [Zoom con el nuevo límite de 33,33](docs/cheats/saitama-primer-plano.png) · [Selector en Extremely Fast](docs/cheats/velocidad-partida.png)

![Ayuda de trucos dentro de la partida](docs/cheats/cheats.png)

Las imágenes y fotogramas se capturaron en partidas locales de demostración a **1024 × 675**. En cada sesión transcurrieron al menos **5 segundos** antes de ejecutar comandos.

---

# 0 A.D. Introductory Information

[![FreeBSD Build Status](https://jenkins.wildfiregames.com/job/0ad-freebsd/job/main/badge/icon?subject=FreeBSD&style=plastic)](https://jenkins.wildfiregames.com/job/0ad-freebsd/job/main/)
[![Linux Build Status](https://jenkins.wildfiregames.com/job/0ad-linux/job/main/badge/icon?subject=Linux&style=plastic)](https://jenkins.wildfiregames.com/job/0ad-linux/job/main/)
[![macOS Build Status](https://jenkins.wildfiregames.com/job/0ad-macos/job/main/badge/icon?subject=macOS&style=plastic)](https://jenkins.wildfiregames.com/job/0ad-macos/job/main/)
[![Windows Build Status](https://jenkins.wildfiregames.com/job/0ad-windows/job/main/badge/icon?subject=Windows&style=plastic)](https://jenkins.wildfiregames.com/job/0ad-windows/job/main/)

[![Game References Checks Status](https://gitea.wildfiregames.com/0ad/0ad/actions/workflows/checkrefs.yml/badge.svg?branch=main)](https://gitea.wildfiregames.com/0ad/0ad/actions?workflow=checkrefs.yml)
[![Pre-commit Checks Status](https://gitea.wildfiregames.com/0ad/0ad/actions/workflows/pre-commit.yml/badge.svg?branch=main)](https://gitea.wildfiregames.com/0ad/0ad/actions?workflow=pre-commit.yml)

[![Bi-Weekly Bundles Status](https://jenkins.wildfiregames.com/job/0ad-bundles/badge/icon?subject=Bi-Weekly%20Bundles&style=plastic)](https://jenkins.wildfiregames.com/job/0ad-bundles)
[![Technical Docs Status](https://jenkins.wildfiregames.com/job/0ad-technical-docs/badge/icon?subject=Technical%20Docs&style=plastic)](https://docs.wildfiregames.com/)
[![Nightly Build Status](https://jenkins.wildfiregames.com/job/0ad-nightly/badge/icon?subject=Nightly%20Build&style=plastic)](https://gitea.wildfiregames.com/0ad/0ad/wiki/NightlyBuild)

0 A.D. (pronounced "zero ey-dee") is a free, open-source, cross-platform
real-time strategy game of ancient warfare.

This is currently an incomplete, under-development version of the game.
We're always interested in getting more people involved, to help bring the game
towards completion and to share the interesting experience of developing a
project of this scope.

There are several ways to contact us and find more information:

- Web site: https://play0ad.com/
- Forums: https://www.wildfiregames.com/forum/
- Gitea (development info, bug tracker): https://gitea.wildfiregames.com/
- IRC: #0ad on irc.quakenet.org

## Running precompiled binaries on Windows

A precompiled, ready-to-play development version of the game is available from
a checkout of the `nightly-build` SVN repository. If you are using the git
repository, you have to follow [the steps below](#compiling-the-game-from-source-code).

In a checkout of the `nightly-build` SVN repository, open the "binaries\system" folder.

- To launch the game: Run pyrogenesis.exe
- To launch the map editor: Run Atlas.bat or "pyrogenesis.exe -editor"

## Compiling the game from source code

The instructions for compiling the game on Windows, Linux and OS X are at
[BuildInstructions](https://gitea.wildfiregames.com/0ad/0ad/wiki/BuildInstructions).

## Reporting problems

Bugs should be reported on Gitea. For information on reporting problems
and finding logs, see [ReportingErrors](https://gitea.wildfiregames.com/0ad/0ad/wiki/ReportingErrors).

## Contributing Code

If you want to help out programming for the game, have a look at
[GettingStartedProgrammers](https://gitea.wildfiregames.com/0ad/0ad/wiki/GettingStartedProgrammers)
or contact us on #0ad-dev on irc.quakenet.org

## Contributing Artwork

If you want to make artwork for the game, have a look at
[For Artists](https://gitea.wildfiregames.com/0ad/0ad/wiki#for-artists)
or visit [the forums](https://www.wildfiregames.com/forum).

## Translating

You can help translating the game at https://www.transifex.com/projects/p/0ad
for more information, see [Localization](https://gitea.wildfiregames.com/0ad/0ad/wiki/Localization)
