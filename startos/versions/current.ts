import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '3.14.0:0',
  releaseNotes: {
    en_US: `Updates BookOrbit to 3.14.0. This release contains security fixes, so updating is recommended.

- Discover suggests books you do not own yet, from Audible and, if an administrator turns it on, Goodreads.
- The Timeline shows every reading day on one page. Reading sessions can be edited, moved or deleted.
- The web audiobook player keeps playing while you move between pages.
- Audiobook requests can name a narrator.
- Titles and series are sorted in a natural order, so numbers sort by value.
- The KOReader plugin works without a connection and syncs your changes later.
- Uploading books now requires editor access to the library.

The first start after the update changes the database and can take longer than usual. Make a backup first: you cannot go back to an older version.

[Full upstream release notes](https://github.com/bookorbit/bookorbit/releases/tag/v3.14.0)`,
    es_ES: `Actualiza BookOrbit a la versión 3.14.0. Esta versión contiene correcciones de seguridad, por lo que se recomienda actualizar.

- Discover sugiere libros que aún no tienes, de Audible y, si un administrador lo activa, de Goodreads.
- La cronología muestra todos los días de lectura en una sola página. Las sesiones de lectura se pueden editar, mover o eliminar.
- El reproductor web de audiolibros sigue sonando mientras cambias de página.
- Las solicitudes de audiolibros pueden indicar un narrador.
- Los títulos y las series se ordenan de forma natural, con los números ordenados por su valor.
- El complemento de KOReader funciona sin conexión y sincroniza tus cambios más tarde.
- Para subir libros ahora se necesita acceso de editor a la biblioteca.

El primer inicio tras la actualización modifica la base de datos y puede tardar más de lo habitual. Haz antes una copia de seguridad: no se puede volver a una versión anterior.

[Notas completas de la versión original](https://github.com/bookorbit/bookorbit/releases/tag/v3.14.0)`,
    de_DE: `Aktualisiert BookOrbit auf 3.14.0. Diese Version enthält Sicherheitskorrekturen, daher wird das Update empfohlen.

- Discover schlägt Bücher vor, die du noch nicht besitzt, von Audible und, wenn ein Administrator es einschaltet, von Goodreads.
- Die Zeitleiste zeigt alle Lesetage auf einer Seite. Lesesitzungen können bearbeitet, verschoben oder gelöscht werden.
- Der Hörbuch-Player im Web spielt weiter, während du zwischen Seiten wechselst.
- Hörbuchanfragen können einen Sprecher nennen.
- Titel und Reihen werden natürlich sortiert, Zahlen also nach ihrem Wert.
- Das KOReader-Plugin funktioniert ohne Verbindung und synchronisiert deine Änderungen später.
- Zum Hochladen von Büchern ist jetzt Bearbeiterzugriff auf die Bibliothek nötig.

Der erste Start nach dem Update ändert die Datenbank und kann länger dauern als sonst. Erstelle vorher ein Backup: Eine Rückkehr zu einer älteren Version ist nicht möglich.

[Vollständige Versionshinweise des Projekts](https://github.com/bookorbit/bookorbit/releases/tag/v3.14.0)`,
    pl_PL: `Aktualizuje BookOrbit do wersji 3.14.0. To wydanie zawiera poprawki bezpieczeństwa, dlatego aktualizacja jest zalecana.

- Discover podpowiada książki, których jeszcze nie masz, z Audible oraz, jeśli administrator to włączy, z Goodreads.
- Oś czasu pokazuje wszystkie dni czytania na jednej stronie. Sesje czytania można edytować, przenosić i usuwać.
- Odtwarzacz audiobooków w przeglądarce gra dalej, gdy przechodzisz między stronami.
- W prośbie o audiobook można podać lektora.
- Tytuły i serie są sortowane naturalnie, a liczby według wartości.
- Wtyczka KOReader działa bez połączenia i później synchronizuje zmiany.
- Przesyłanie książek wymaga teraz dostępu edytora do biblioteki.

Pierwsze uruchomienie po aktualizacji zmienia bazę danych i może potrwać dłużej niż zwykle. Najpierw wykonaj kopię zapasową: nie można wrócić do starszej wersji.

[Pełne informacje o wydaniu](https://github.com/bookorbit/bookorbit/releases/tag/v3.14.0)`,
    fr_FR: `Met à jour BookOrbit vers la version 3.14.0. Cette version contient des correctifs de sécurité : la mise à jour est recommandée.

- Discover suggère des livres que vous n'avez pas encore, depuis Audible et, si un administrateur l'active, Goodreads.
- La chronologie affiche tous les jours de lecture sur une seule page. Les sessions de lecture peuvent être modifiées, déplacées ou supprimées.
- Le lecteur web de livres audio continue de jouer lorsque vous changez de page.
- Les demandes de livres audio peuvent préciser un narrateur.
- Les titres et les séries sont triés dans un ordre naturel, les nombres selon leur valeur.
- Le module KOReader fonctionne sans connexion et synchronise vos modifications plus tard.
- L'envoi de livres nécessite désormais un accès éditeur à la bibliothèque.

Le premier démarrage après la mise à jour modifie la base de données et peut être plus long que d'habitude. Faites d'abord une sauvegarde : il est impossible de revenir à une version antérieure.

[Notes de version complètes](https://github.com/bookorbit/bookorbit/releases/tag/v3.14.0)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
