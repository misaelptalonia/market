# El Alquimista

## Conectar Supabase

1. Abre el proyecto `https://wczfanseqmniwvqybagk.supabase.co` y ve a **SQL Editor**.
2. Ejecuta el contenido de [`supabase/setup.sql`](./supabase/setup.sql). Esto crea las tablas, el bucket público `galeria`, las políticas RLS y el contenido de ejemplo.
3. En **Authentication → Users**, crea la cuenta del administrador. Copia su UUID y asígnale el rol `admin` desde SQL Editor:

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where id = 'f105613b-fe4c-4a93-acff-4f00936fdceb';
   ```

4. Inicia sesión en la página con el correo y la contraseña de esa cuenta.

La URL y la clave `publishable` del proyecto están en [`js/supabase-config.js`](./js/supabase-config.js). Esa clave está diseñada para estar en el navegador; el acceso se limita mediante RLS. Nunca pongas una clave `service_role` en el cliente.

La galería carga sus registros desde Supabase y los archivos seleccionados en el formulario se suben al bucket `galeria`. La carpeta `assets/img/galeria/` es un espacio local para organizar imágenes: no se sincroniza sola; selecciona cada archivo desde **Acceso Admin → Subir Nueva Imagen**.

Sirve el sitio desde un servidor local o publícalo por HTTPS. La página requiere internet para cargar Supabase, Tailwind, Lucide y las fuentes.