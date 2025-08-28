
// Navegación de tabs

function toggleTab() {
    const tabs = document.querySelectorAll('.tab');
    const contents = document.querySelectorAll('.tab-content');

    //Manejo de clases en tabs y contenidos

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));

            tab.classList.add('active');
            const contentEl = document.getElementById(tab.dataset.tab);
            if (contentEl) {
                contentEl.classList.add('active');
            }
        });
    });
}


//Función para manejar el formulario GET

function toggleGet() {
    const getForm = document.getElementById('get-form');

    getForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emp_no = document.getElementById('emp_no').value.trim();

        if (!emp_no) {
            alert('El número de empleado es requerido');
            return;
        }

        try {
            const res = await fetch(`/employees/${emp_no}`);
            if (!res.ok) {
                if (res.status === 404) {
                    alert('No se encontró ningún registro con el ID proporcionado.');
                } else {
                    const err = await res.json().catch(() => ({}));
                    alert('Error: ' + (err.error || err.message || res.status));
                }
                return;
            }

            // Mostrar los datos en el área designada, usando slice para recortar información innecesaria de las fechas

            const data = await res.json();
            const birthDate = typeof data.birth_date === 'string' ? data.birth_date.slice(0, 10) : '';
            const hireDate = typeof data.hire_date === 'string' ? data.hire_date.slice(0, 10) : '';
            document.getElementById('get-result-content').innerHTML =
                `Número de Empleado: ${data.emp_no}\n` +
                `Nombre: ${data.first_name} ${data.last_name}\n` +
                `Fecha de Nacimiento: ${birthDate}\n` +
                `Género: ${data.gender}\n` +
                `Fecha de Contratación: ${hireDate}`;
            document.getElementById('get-result').style.display = 'block';
        } catch (err) {
            alert('Error al obtener los datos: ' + err.message);
        }
    });
};

// Event Listener para el botón Limpiar del formulario GET

window.addEventListener('click', (e) => {
    if (e.target.id === 'get-clear') {
        document.getElementById('get-form').reset();
        document.getElementById('get-result').style.display = 'none';
        document.getElementById('get-result-content').innerHTML = '';
    }
});

//Forma previa de mostrar datos de petición GET en un alert
/*alert(`Datos del Empleado:\n\nNúmero: ${data.emp_no}\nNombre: ${data.first_name} ${data.last_name}\nFecha de Nacimiento: ${data.birth_date.slice(0, 10)}\n Género: ${data.gender}\nFecha de Contratación: ${data.hire_date.slice(0, 10)}`);*/


//Función para manejar el formulario POST

function togglePost() {
    const postForm = document.getElementById('post-form');
    const postResult = document.getElementById('post-result');

    postForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emp_no = document.getElementById('post-emp_no').value.trim();
        const first_name = document.getElementById('post-first_name').value.trim();
        const last_name = document.getElementById('post-last_name').value.trim();
        const gender = document.getElementById('post-gender').value;
        const hire_date = document.getElementById('post-hire_date').value;
        const birth_date = document.getElementById('post-birth_date').value;

        if (!emp_no || !first_name || !last_name || gender === "Selecciona el género apropiado." || !hire_date || !birth_date) {
            alert('Todos los campos son obligatorios');
            return;
        }
        try {
            const res = await fetch('/employees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ emp_no, first_name, last_name, gender, hire_date, birth_date })
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                alert('Error: ' + (err.error || err.message || res.status));
                return;
            }
            if (res.ok) {
                const result = await res.json();
                postForm.reset();
                postResult.textContent = 'Empleado agregado exitosamente. ID: ' + result.emp_no;
                postResult.style.display = 'block';
                postResult.classList.remove('fade-out');
                setTimeout(() => {
                    postResult.classList.add('fade-out');
                    setTimeout(() => {
                        postResult.style.display = 'none';
                        postResult.classList.remove('fade-out');
                    }, 1000);
                }, 2500);
            }
        } catch (err) {
            alert('Error al insertar los datos: ' + err.message);
        }
    });

}

// Event Listener para el botón Limpiar del formulario PUT

window.addEventListener('click', (e) => {
    if (e.target.id === 'put-check-clear') {
        document.getElementById('put-check-form').reset();
        document.getElementById('put-form').style.display = 'none';
    }
});

// Función para convertir fechas a formato YYYY-MM-DD al rellenar el formulario PUT en la pestaña Actualizar (Gracias por el tip, profe!)
// Se deja como función aparte por si se necesita en otro contexto

function toYmd(dateStr) {
    const d = new Date(dateStr);
    if (isNaN(d)) return '';
    return d.toISOString().slice(0, 10);
}


//Función para manejar el formulario PUT

function togglePut() {
    const putCheckForm = document.getElementById('put-check-form');
    const putForm = document.getElementById('put-form');
    const putResult = document.getElementById('put-result');

    putForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emp_no = document.getElementById('put-emp_no').value.trim();
        const birth_date = document.getElementById('put-birth-date').value;
        const first_name = document.getElementById('put-first_name').value.trim();
        const last_name = document.getElementById('put-last_name').value.trim();
        const hire_date = document.getElementById('put-hire-date').value;
        const gender = document.getElementById('put-gender').value;

        if (!birth_date || !first_name || !last_name || !hire_date || !gender) {
            alert('Todos los campos son obligatorios');
            return;
        }

        try {
            const res = await fetch(`/employees/${emp_no}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ birth_date, first_name, last_name, gender, hire_date })
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                alert('Error: ' + (err.error || err.message || res.status));
                return;
            }
            if (res.ok) {
                await res.json();
                putForm.reset();
                putCheckForm.reset();
                putResult.textContent = 'Empleado actualizado exitosamente.';
                putResult.style.display = 'block';
                putResult.classList.remove('fade-out');
                setTimeout(() => {
                    putResult.classList.add('fade-out');
                    setTimeout(() => {
                        putResult.style.display = 'none';
                        putResult.classList.remove('fade-out');
                    }, 1000);
                }, 2500);
                setTimeout(() => {
                    putForm.style.display = 'none';
                }, 3000);
            }
        } catch (err) {
            alert('Error al actualizar los datos: ' + err.message);
        }
    });

    // Event Listener para manejar el formulario de verificación antes de mostrar el formulario PUT

    putCheckForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emp_no = document.getElementById('put-check-emp_no').value.trim();

        if (!emp_no) {
            alert('El número de empleado es requerido');
            return;
        }

        try {
            const res = await fetch(`/employees/${emp_no}`);
            if (!res.ok) {
                if (res.status === 404) {
                    alert('No se encontró ningún registro con el ID proporcionado.');
                } else {
                    const err = await res.json().catch(() => ({}));
                    alert('Error: ' + (err.error || err.message || res.status));
                }
                return;
            }

            const data = await res.json();

            // Rellenar el formulario PUT con los datos obtenidos

            document.getElementById('put-emp_no').value = data.emp_no ?? '';
            document.getElementById('put-birth-date').value = toYmd(data.birth_date) ?? '';
            document.getElementById('put-first_name').value = data.first_name ?? '';
            document.getElementById('put-last_name').value = data.last_name ?? '';
            document.getElementById('put-hire-date').value = toYmd(data.hire_date) ?? '';
            document.getElementById('put-gender').value = data.gender;

            putForm.style.display = 'block';
        } catch (err) {
            alert('Error al obtener los datos: ' + err.message);
        }
    });
}

//Función para manejar el formulario DELETE

function toggleDelete() {
    const deleteForm = document.getElementById('delete-form');
    const confirmPrompt = document.getElementById('delete-confirm-prompt');
    const confirmYes = document.getElementById('delete-confirm-yes');
    const confirmNo = document.getElementById('delete-confirm-no');
    const deleteResult = document.getElementById('delete-result');
    let pendingEmpNo = null;

    deleteForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const emp_no = document.getElementById('delete-emp_no').value.trim();

        if (!emp_no) {
            alert('El número de empleado es requerido');
            return;
        }

        // Revisión preliminar para ver si el empleado existe
        try {
            const res = await fetch(`/employees/${emp_no}`);
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                alert('Error: ' + (err.error || err.message || res.status));
                return;
            }
        } catch (err) {
            alert('Error al verificar los datos: ' + err.message);
            return;
        }

        // Si el empleado existe, mostrar el prompt de confirmación
        pendingEmpNo = emp_no;
        confirmPrompt.style.display = 'block';
    });

    //Event listener para manejar la confirmación de eliminación

    confirmYes.addEventListener('click', async () => {
        if (!pendingEmpNo) return;
        try {
            const res = await fetch(`/employees/${pendingEmpNo}`, { method: 'DELETE' });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                alert('Error: ' + (err.error || err.message || res.status));
                confirmPrompt.style.display = 'none';
                return;
            }
            if (res.ok) {
                await res.json();
                deleteForm.reset();
                deleteResult.textContent = 'Empleado actualizado exitosamente.';
                deleteResult.style.display = 'block';
                deleteResult.classList.remove('fade-out');
                setTimeout(() => {
                    deleteResult.classList.add('fade-out');
                    setTimeout(() => {
                        deleteResult.style.display = 'none';
                        deleteResult.classList.remove('fade-out');
                    }, 1000);
                }, 2500);
            }
        } catch (err) {
            alert('Error al eliminar los datos: ' + err.message);
        }
        confirmPrompt.style.display = 'none';
        pendingEmpNo = null;
    });

    confirmNo.addEventListener('click', () => {
        confirmPrompt.style.display = 'none';
        pendingEmpNo = null;
    });
}

// Util para evitar XSS (No usado en este contexto, pero puede ser útil)

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, s => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": "&#39;"
    }[s]));
}

// Inicialización de los formularios y tabs al cargar el DOM

window.addEventListener('DOMContentLoaded', () => {
    toggleTab();
    toggleGet();
    togglePost();
    togglePut();
    toggleDelete();
});