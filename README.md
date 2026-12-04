# El Alquimista

## Configurar Supabase

1. Abre el proyecto `https://wczfanseqmniwvqybagk.supabase.co` y ejecuta [`supabase/setup.sql`](./supabase/setup.sql) desde **SQL Editor**. El script configura:
   - Las tablas `literary_works` y `gallery_images`, junto con contenido de ejemplo.
   - RLS para permitir lectura pública y limitar la inserción y eliminación al rol `admin` guardado en `app_metadata`.
   - El bucket público `galeria`, con un límite de 10 MB por imagen y tipos MIME permitidos para imágenes.
2. Da de alta la cuenta administradora en **Authentication → Users** (opción para agregar/crear usuario), indicando su correo y contraseña. La aplicación no ofrece registro público: solo permite iniciar sesión con una cuenta ya creada.
3. Copia el UUID de esa cuenta y asígnale el rol `admin` desde **SQL Editor**. Sustituye el UUID del ejemplo si la cuenta creada tiene otro:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where id = 'f105613b-fe4c-4a93-acff-4f00936fdceb';
   ```

4. Inicia sesión en la página con el correo y la contraseña de esa cuenta. Si ya tenías una sesión abierta cuando asignaste el rol, vuelve a iniciar sesión para cargar los permisos actualizados.

La URL y la clave `publishable` del proyecto están en [`js/supabase-config.js`](./js/supabase-config.js). Esa clave está diseñada para estar en el navegador; el acceso se limita mediante RLS. Nunca pongas una clave `service_role` en el cliente.

La galería carga sus registros desde Supabase y los archivos seleccionados en el formulario se suben al bucket `galeria`. Las imágenes deben ser JPEG, PNG, WebP, GIF o AVIF. La carpeta `assets/img/galeria/` es un espacio local para organizar imágenes: no se sincroniza sola; selecciona cada archivo desde **Acceso Admin → Subir Nueva Imagen**.

Sirve el sitio desde un servidor local o publícalo por HTTPS. La página requiere internet para cargar Supabase, Tailwind, Lucide y las fuentes.