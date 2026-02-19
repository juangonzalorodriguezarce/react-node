const express = require("express");
const app = express();
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");

app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "empleados_crud",
});

// ----- CRUD Empleados ----- //
app.post("/create", (req, res) => {
  const {
    nombre,
    apaterno,
    amaterno,
    email,
    fechaNacimiento,
    edad,
    pais,
    cargo,
    anios
  } = req.body;

  db.query(
    `INSERT INTO empleados
     (nombre, apaterno, amaterno, email, fechaNacimiento, edad, pais, cargo, anios)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      nombre,
      apaterno,
      amaterno,
      email,
      fechaNacimiento,
      edad,
      pais,
      cargo,
      anios
    ],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).send({ msg: "Error en base de datos" });
      }
      res.send({ msg: "Empleado registrado con éxito" });
    }
  );
});

app.get("/empleados", (req, res) => {
  db.query("SELECT * FROM empleados", (err, result) => {
    if (err) return res.status(500).send({ msg: err });
    res.send(result);
  });
});

app.delete("/delete/:id", (req, res) => {
  db.query("DELETE FROM empleados WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).send({ msg: err });
    res.send({ msg: "Empleado eliminado con éxito" });
  });
});

// ----- Registro de usuarios ----- //
app.post("/register", async (req, res) => {
  const { username, password, rol } = req.body;

  const hashed = await bcrypt.hash(password, 10);
  db.query(
    "INSERT INTO usuarios(username, password, rol) VALUES(?, ?, ?)",
    [username, hashed, rol],
    (err) => {
      if (err) return res.status(500).send({ msg: "Usuario ya existe" });
      res.send({ msg: "Usuario registrado con éxito" });
    }
  );
});

// ----- Login ----- //
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM usuarios WHERE username=?",
    [username],
    async (err, result) => {
      if (err || result.length === 0)
        return res.status(400).send({ msg: "Usuario no encontrado" });

      const user = result[0];
      const match = await bcrypt.compare(password, user.password);
      if (!match)
        return res.status(400).send({ msg: "Contraseña incorrecta" });

      res.send({
        msg: "Login exitoso",
        username: user.username,
        rol: user.rol,
      });
    }
  );
});

// ----- UPDATE EMPLEADO ----- //
app.put("/update/:id", (req, res) => {
  const { id } = req.params;
  const {
    nombre,
    apaterno,
    amaterno,
    email,
    fechaNacimiento,
    edad,
    pais,
    cargo,
    anios,
  } = req.body;

  db.query(
    `UPDATE empleados 
     SET nombre=?, apaterno=?, amaterno=?, email=?, fechaNacimiento=?, edad=?, pais=?, cargo=?, anios=?
     WHERE id=?`,
    [
      nombre,
      apaterno,
      amaterno,
      email,
      fechaNacimiento,
      edad,
      pais,
      cargo,
      anios,
      id,
    ],
    (err) => {
      if (err) {
        console.error(err);
        return res.status(500).send({ msg: "Error al actualizar empleado" });
      }

      res.send({ msg: "Empleado actualizado correctamente" });
    }
  );
});

app.listen(3001, () => {
  console.log("Servidor corriendo en http://localhost:3001");
});