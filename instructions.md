# BookOrbit

## Documentation

- [BookOrbit documentation](https://bookorbit.app/what-is-bookorbit/) ([source](https://github.com/bookorbit/bookorbit-site/tree/main/src/content/docs)) — upstream's user guide: libraries, readers, phone apps, Kobo, KOReader, OPDS, single sign-on, book requests and imports

## What you get on StartOS

- The BookOrbit web interface, which is also the address for its phone apps, Kobo, KOReader and OPDS readers.
- Your books, read from StartOS shared volumes, where other services such as Chaptarr, Kavita or Audiobookshelf can use the same files.
- Accounts, reading progress, covers and settings in StartOS backups. The book files are backed up with the shared volume that holds them.

## Getting set up

1. Run **Show Setup Token** and copy the token.
2. In StartOS, open **System → Shared Volumes** and create a volume for your books, or pick one you already have. Give BookOrbit access to it, either there or on this service's **Shared Volumes** tab. **Read-only** is enough to read and listen. Choose **Read/write** if BookOrbit should also upload, rename or delete books, or save details into the files.
3. Start BookOrbit and open the **Web UI**.
4. On the setup page, paste the token and create your account. This account is the administrator.
5. Create a library and add its folder: choose **Browse** and pick your volume, or paste a path such as `/mnt/volumes/<volume name>/ebooks`. Separate libraries for ebooks, audiobooks and comics work best.
6. If the volume is **Read-only**, turn on **Read-only library** in that library's **File updates** settings. If file updates are switched on without it, BookOrbit keeps trying to save your edits into the files, and only its log shows that this fails.

## Using BookOrbit

### Phone apps, Kobo, KOReader and OPDS

Enter the same address you open BookOrbit at in a browser. The device has to trust that address's certificate: a phone that already opens BookOrbit in its browser without a warning is ready. A Kobo can't install your server's certificate, so give it a public domain address or a plain `http://` address on your home network.

### Actions

- **Show Setup Token** — shows the token the setup page asks for. It is only needed until your first account exists.
- **Reset Password** — makes a new password for an account that can't sign in, and signs that account out everywhere. Copy the new password when it appears; it is not shown again.
- **Set Primary URL** — chooses the address BookOrbit puts in emails, password reset links and single sign-on. Pick the address your readers use. If you use single sign-on, set the same address in your sign-on provider.

### Bringing in another library

BookOrbit can import details and reading progress from Audiobookshelf, Calibre-Web Automated, Booklore and Grimmory. Scan your books into a library first. To import from a backup file, copy the file to a shared volume BookOrbit can read and enter its path, such as `/mnt/volumes/<volume name>/backup.audiobookshelf`.

### Connecting other services

When BookOrbit asks for the address of another service, such as a download client, Audiobookshelf or a single sign-on provider, enter one with an IP address or a domain. Addresses ending in `.local` do not work inside BookOrbit. HTTPS addresses of services on this server work, because BookOrbit trusts your server's certificate.

### Shared volumes

- **Giving, changing, renaming or removing access restarts BookOrbit**, which takes a few seconds.
- **If a volume is offline** — an unplugged drive, a network share that is down — BookOrbit keeps running, and the **Shared Volumes** health check names what is missing.
- **Network shares have to be Read-only.** BookOrbit does not support writing to them.
- **Renaming a volume moves its folder** from `/mnt/volumes/<old name>` to `/mnt/volumes/<new name>`, and BookOrbit does not follow it: the affected books show as missing. The simplest fix is to rename the volume back and scan the libraries. To keep the new name, do this for each affected library:
  1. Edit the library and **add** the new folder. **Leave the old folder in the list**, and save.
  2. Wait for the scan to finish and check that the books are no longer missing.
  3. Edit the library again, remove the old folder, and save.

  Never swap the old folder for the new one in a single step. BookOrbit then deletes those books from its database, with their reading progress, notes, highlights and ratings, and adds them again as new books. The files themselves are not touched.
- **Back the volume up separately.** A backup of BookOrbit does not include your books; select the volume itself when you create a StartOS backup.

### After restoring a backup

1. Give BookOrbit access to its shared volume again, on this service's **Shared Volumes** tab. Your libraries find their books by themselves if the volume has the same name as before.
2. If you used a domain for BookOrbit, add it again. StartOS does not restore domains.
3. Open the **Web UI** and compare its address with the one you used before. StartOS may have given BookOrbit a new port. If so, enter the new address in your phone apps, Kobo, KOReader and OPDS readers, and in your sign-on provider.

### Privacy

BookOrbit fetches book details and covers itself, and contacts any service you connect, such as Hardcover, Readwise or a download source, so those services see your server's address. The same goes for Audible, and for Goodreads if you turn it on, when someone asks for suggestions under **Discover**. If you publish BookOrbit through a tunnel to keep your home IP private, send its outbound traffic through that tunnel too. If you use a tunnel for another reason, there is nothing to change.

## Limitations

- Creating narration for a book, and the Kokoro voices, need extra servers this service does not include. Books that already contain their narration play normally.
- Files reach the **Library Dock** by uploading them in the web interface. Its folder can't be opened from other services or devices.
- Times you set for scheduled library scans and for building story guides are in UTC, not your local time.
