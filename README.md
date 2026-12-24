# studio.mcsyauqi.com
Tur 3D satu kamar (studio YouTube lantai 2): kondisi sekarang vs setup ideal, saklar per lampu.
`site/` = yang tayang. `sumber/` (lokal, tidak di-commit) = turunan `D:\Projects\Creativism Office 3D`:
- `bash buat.sh <ideal|now|t1..t5> 512 1` : model -> cahaya Blender per lampu -> `situs/data` (sekitar 2 menit). Ubah perabot di `js/rooms/studio_room.js` (cabang `IDEAL`), rombak total di `js/rooms/studio_total.js`, lampu di `tools/bake_studio.py`.
- `node tools/lihat.mjs`, `node tools/uji.mjs [url]` : gambar uji dan uji pengunjung. Jalankan dari folder yang punya `situs/`.
Setelah data berubah, naikkan `?v=` di `site/index.html`. Push tidak memicu deploy: panggil Coolify deploy untuk aplikasi `studio-mcsyauqi`.
