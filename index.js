//Importación de módulos necesarios

const path = require('path');
const express = require('express');
const mysql = require('mysql2');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

//Conexión a la base de datos MySQL con un pool 

const db_con = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '0000',
    database: 'employees',
    charset: 'utf8mb4_general_ci'
});

/*
const qSelect = `SELECT * FROM employees LIMIT 10`;
const qName = `SELECT first_name FROM employees LIMIT 10`;*/

//Función para realizar consultas de ejemplo; se dejarán en el código a modo de referencia, ya que el enfoque del proyecto cambió a una API REST. 

/*async function sampleQueries() {
    try {
        await db_con.promise().connect();
        console.log("Conexión exitosa a la base de datos");

        const [r1] = await db_con.promise().query(qSelect);
        console.log("\n== Primeros 10 Registros de 'Employees' ==");
        console.table(r1);

        const [r2] = await db_con.promise().query(qName);
        console.log("\n== Primeros 10 Nombres ==");
        console.table(r2);

    } catch (err) {
        console.log("Error al conectarse a la base de datos:", err);
    } finally {
        db_con.end();
    }
};*/

//Establecer una ruta estática para servir el archivo HTML

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

//Endpoints para manejar conexiones CRUD a la base de datos 'employees'


//GET
app.get('/employees/:emp_no', async (req, res) => {
    const emp_no = req.params.emp_no;
    try {
        const selectSQL = `SELECT * FROM employees WHERE emp_no = ?`;
        const [rows] = await db_con.promise().query(selectSQL, [emp_no]);
        if (rows.length > 0) {
            res.json(rows[0]);
        } else {
            res.status(404).json({ message: "No se encontró ningún registro con el ID proporcionado." });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//POST
app.post('/employees', async (req, res) => {
    const { emp_no, birth_date, first_name, last_name, gender, hire_date } = req.body;
    try {
        const checkSQL = `SELECT emp_no FROM employees WHERE emp_no = ?`;
        const [rows] = await db_con.promise().query(checkSQL, [emp_no]);
        if (rows.length > 0) {
            return res.status(400).json({ message: "El número de empleado ya existe. No se puede insertar." });
        }
        const insertSQL = `INSERT INTO employees (emp_no, birth_date, first_name, last_name, gender, hire_date) VALUES (?, ?, ?, ?, ?, ?)`;
        const [result] = await db_con.promise().query(insertSQL, [emp_no, birth_date, first_name, last_name, gender, hire_date]);
        res.json({ message: "Registro insertado con éxito", emp_no });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//PUT
app.put('/employees/:emp_no', async (req, res) => {
    const emp_no = req.params.emp_no;
    const { birth_date, first_name, last_name, gender, hire_date } = req.body;
    try {
        const updateSQL = `UPDATE employees SET birth_date = ?, first_name = ?, last_name = ?, gender = ?, hire_date = ? WHERE emp_no = ?`;
        const [result] = await db_con.promise().query(updateSQL, [birth_date, first_name, last_name, gender, hire_date, emp_no]);
        res.json({ message: "Registro actualizado con éxito", result });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//DELETE
app.delete('/employees/:emp_no', async (req, res) => {
    const emp_no = req.params.emp_no;
    try {
        const deleteSQL = `DELETE FROM employees WHERE emp_no = ?`;
        const [result] = await db_con.promise().query(deleteSQL, [emp_no]);
        res.json({ message: "Registro eliminado con éxito", result });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

//Iniciar el servidor en el puerto 3000
app.listen(3000, () => {
    console.log('Servidor Express escuchando en el puerto 3000');
});