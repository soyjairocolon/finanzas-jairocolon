Frontend React	finanzas.jairocolon.com, con el panel privado Mis ahorros en /ahorro.

Backend Node.js	Repositorio privado finanzas-jairocolon-api, desplegado como app independiente en api-finanzas.jairocolon.com.

Base de datos MySQL	Una sola base en Hostinger para tu usuario, tus ahorros y sus movimientos.


<!-- ----------------------------------- -->
Cómo funcionaría Mis ahorros
En /ahorro verías el saldo total y una tarjeta por cada ahorro. Con Crear nuevo ahorro puedes elegir un nombre como Vacaciones, Emergencia, Carro o Compra de apartamento, o escribir el tuyo.
- Para crear un ahorro, solo se exige el nombre. El monto de la meta, la fecha objetivo y el saldo inicial son opcionales. Si ingresas un saldo inicial, queda registrado como el primer aporte.
- Dentro de cada ahorro, puedes agregar un aporte o registrar un retiro con monto, fecha y nota opcional. Ahí ves el saldo, el historial y el porcentaje de avance si definiste una meta.
- Al guardar un movimiento, la API valida y guarda el registro en MySQL, y devuelve el saldo actualizado. La pantalla actualiza el ahorro y el total general con esos valores.
En qué orden lo hacemos
1. Montamos el proyecto backend por separado. Empezamos con acceso privado para tu usuario y los datos de ahorros y movimientos.
2. Creamos MySQL desde el sitio del backend en Hostinger. En la captura tienes seleccionado el frontend. Cuando esté dada de alta la app Node, usaría finanzas como nombre de la base y finanzas_api como usuario. hPanel añadirá su prefijo y la contraseña quedará en las variables del servidor. Si ya creaste la base desde el frontend, puedes desasignarla y asignarla al backend dentro del mismo plan. www.hostinger.com
3. Conectamos React y probamos el flujo completo. Creamos Vacaciones y Emergencia, registramos un aporte en cada uno y un retiro en uno solo. Al recargar o entrar desde otro dispositivo, los saldos individuales y el total deben coincidir.