Deploy (GitHub Pages, free):
1. New repo under khaledmousa2005, e.g. "tech" -> site at https://khaledmousa2005.github.io/tech/ (or name it khaledmousa2005.github.io only if replacing the store - DON'T).
2. Upload all files in this folder (keep downloads/ with Mirfaq.apk and HiwarX.apk inside).
3. Settings > Pages > Deploy from branch main / root.
All paths are relative, so it works under /tech/ as well as at a root domain.

--- Release step: the permanent download link ---
Permanent link (share this one): https://elkhaledtech.github.io/downloads/Mirfaq.apk
It is a plain copy of the newest APK, so whoever taps it gets whatever is current at that moment.
On every release, after the build is verified:
  1. cp Mirfaq-vX.Y.Z.apk downloads/Mirfaq-vX.Y.Z.apk   (keep the versioned copy, as always)
  2. cp Mirfaq-vX.Y.Z.apk downloads/Mirfaq.apk          (this is the whole "make the link current" step)
  3. update the version, size and Android line in mirfaq/download/index.html
  4. git add downloads/Mirfaq.apk downloads/Mirfaq-vX.Y.Z.apk mirfaq/download/index.html
     git commit -m "Mirfaq X.Y.Z" && git push
  5. verify the served bytes are the new build:
     curl -sSL https://elkhaledtech.github.io/downloads/Mirfaq.apk | sha256sum
     (compare with the sha256 of the file just built)
GitHub Pages picks the push up in about a minute; pages are cached with max-age=600, so an
old copy can stick in a browser/CDN cache for up to 10 minutes after the push.
Never point a shared link at a versioned file name (Mirfaq-vX.Y.Z.apk) - those freeze at that build.
