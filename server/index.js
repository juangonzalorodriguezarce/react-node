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
    fechaNacimiento,
    edad,
    pais,
    cargo,
    anios
  } = req.body;

  console.log("BODY RECIBIDO:", req.body);

  db.query(
    `INSERT INTO empleados 
     (nombre, apaterno, amaterno, fechaNacimiento, edad, pais, cargo, anios)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      nombre,
      apaterno,
      amaterno,
      fechaNacimiento,
      edad,
      pais,
      cargo,
      anios
    ],
    (err, result) => {
      if (err) {
        console.error("ERROR MYSQL:", err);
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

app.put("/update", (req, res) => {
  const { id, nombre, edad, pais, cargo, anios } = req.body;
  db.query(
    "UPDATE empleados SET nombre=?,edad=?,pais=?,cargo=?,anios=? WHERE id=?",
    [nombre, edad, pais, cargo, anios, id],
    (err, result) => {
      if (err) return res.status(500).send({ msg: err });
      res.send({ msg: "Empleado actualizado con éxito" });
    }
  );
});

app.delete("/delete/:id", (req, res) => {
  const id = req.params.id;
  db.query("DELETE FROM empleados WHERE id=?", [id], (err, result) => {
    if (err) return res.status(500).send({ msg: err });
    res.send({ msg: "Empleado eliminado con éxito" });
  });
});

// ----- Registro de usuarios ----- //
app.post("/register", async (req, res) => {
  const { username, password, rol } = req.body;
  if (!username || !password || !rol)
    return res.status(400).send({ msg: "Usuario, contraseña y rol son obligatorios" });

  try {
    const hashed = await bcrypt.hash(password, 10);
    db.query(
      "INSERT INTO usuarios(username, password, rol) VALUES(?, ?, ?)",
      [username, hashed, rol],
      (err, result) => {
        if (err) return res.status(500).send({ msg: "Usuario ya existe o error en la base" });
        res.send({ msg: "Usuario registrado con éxito" });
      }
    );
  } catch (error) {
    res.status(500).send({ msg: "Error en el servidor" });
  }
});

// ----- Login de usuarios ----- //
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password)
    return res.status(400).send({ msg: "Usuario y contraseña son obligatorios" });

  db.query(
    "SELECT * FROM usuarios WHERE username=?",
    [username],
    async (err, result) => {
      if (err)
        return res.status(500).send({ msg: "Error en el servidor" });

      if (result.length === 0)
        return res.status(400).send({ msg: "Usuario no encontrado" });

      const user = result[0];

      const match = await bcrypt.compare(password, user.password);
      if (!match)
        return res.status(400).send({ msg: "Contraseña incorrecta" });

      // 🔥 AQUÍ ESTÁ LA CLAVE
      res.send({
        msg: "Login exitoso",
        rol: user.rol,
        username: user.username,       
      }
      
    );
    }
  );
});

// Listar todos los usuarios
app.get("/usuarios", (req, res) => {
  db.query("SELECT id, username, rol FROM usuarios", (err, result) => {
    if (err) return res.status(500).send({ msg: "Error al obtener usuarios" });
    res.send(result);
  });
});



app.listen(3001, () => {
  console.log("Servidor corriendo en http://localhost:3001");
});
