const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// =====================================================
// ENDPOINT DE PRUEBA - Ver estructura de tabla
// =====================================================
app.get('/api/test-table', async (req, res) => {
  try {
    // Verificar columnas de la tabla children
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .limit(1);
    
    console.log('Estructura de children - primer registro:', data);
    console.log('Error:', error);
    
    res.json({ 
      message: 'Verifica la terminal para ver la estructura',
      sample: data,
      error: error
    });
  } catch (err) {
    res.json({ error: err.message });
  }
});

// =====================================================
// HEALTH CHECK
// =====================================================
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Servidor funcionando' });
});

// =====================================================
// BE-02: REGISTRO DE PADRES
// =====================================================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }
    if (name.length > 100) {
      return res.status(400).json({ error: 'El nombre no puede exceder 100 caracteres' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Email inválido' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 8 caracteres' });
    }

    const { data: existingUser } = await supabase
      .from('users')
      .select('email')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(409).json({ error: 'Email ya registrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([{ name, email, password_hash: passwordHash }])
      .select()
      .single();

    if (insertError) {
      return res.status(500).json({ error: 'Error al crear usuario' });
    }

    const token = jwt.sign(
      { user_id: newUser.id, email: newUser.email },
      process.env.JWT_SECRET || 'mi_secreto_temporal',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      user_id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      token
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// =====================================================
// BE-03: LOGIN DE PADRES
// =====================================================
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son obligatorios' });
    }

    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { user_id: user.id, email: user.email },
      process.env.JWT_SECRET || 'mi_secreto_temporal',
      { expiresIn: '7d' }
    );

    res.json({
      user_id: user.id,
      name: user.name,
      email: user.email,
      token
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// =====================================================
// BE-05: LOGIN DE NIÑOS (código 6 dígitos)
// =====================================================
app.post('/api/auth/child-login', async (req, res) => {
  try {
    const { access_code } = req.body;

    if (!access_code || access_code.length !== 6) {
      return res.status(400).json({ error: 'El código debe ser de 6 dígitos' });
    }

    const { data: children, error } = await supabase
      .from('children')
      .select('*')
      .eq('access_code', access_code);

    if (error || !children || children.length === 0) {
      return res.status(404).json({ error: 'Código inválido' });
    }

    const child = children[0];
    const birthDate = new Date(child.birth_date);
    const ageDifMs = Date.now() - birthDate.getTime();
    const ageDate = new Date(ageDifMs);
    const age = Math.abs(ageDate.getUTCFullYear() - 1970);

    res.json({
      child_id: child.id,
      name: child.name,
      age: age,
      gender: child.gender,
      avatar_url: child.avatar_url,
      access_code: child.access_code
    });

  } catch (error) {
    console.error('Error en child-login:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// =====================================================
// BE-04: MIDDLEWARE JWT
// =====================================================
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader) {
    return res.status(401).json({ error: 'Token requerido' });
  }
  
  const token = authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Token requerido' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expirado' });
    }
    return res.status(401).json({ error: 'Token inválido' });
  }
};

// =====================================================
// ENDPOINT PROTEGIDO - PERFIL
// =====================================================
app.get('/api/profile', verifyToken, async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, created_at')
      .eq('id', req.user.user_id)
      .single();
    
    if (error) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Error en profile:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// =====================================================
// CH-01: CREAR NIÑO (requiere autenticación) - CON LOGS
// =====================================================
app.post('/api/children', verifyToken, async (req, res) => {
  try {
    const { name, birth_date, gender } = req.body;
    const user_id = req.user.user_id;

    console.log('========== CREAR NIÑO ==========');
    console.log('Datos recibidos:', { name, birth_date, gender, user_id });

    // Validaciones
    if (!name || !birth_date || !gender) {
      console.log('Error: Faltan campos');
      return res.status(400).json({ error: 'Nombre, fecha de nacimiento y género son obligatorios' });
    }
    if (name.length > 100) {
      console.log('Error: Nombre muy largo');
      return res.status(400).json({ error: 'El nombre no puede exceder 100 caracteres' });
    }
    if (!['M', 'F', 'O'].includes(gender)) {
      console.log('Error: Género inválido');
      return res.status(400).json({ error: 'Género debe ser M, F o O' });
    }

    // Validar edad
    const birthDate = new Date(birth_date);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    console.log('Edad calculada:', age);
    if (age < 7 || age > 10) {
      console.log('Error: Edad fuera de rango');
      return res.status(400).json({ error: 'El niño debe tener entre 7 y 10 años' });
    }

    // Verificar límite de 3 niños
    const { data: existingChildren, error: countError } = await supabase
      .from('user_children')
      .select('child_id')
      .eq('user_id', user_id);

    console.log('Niños existentes:', existingChildren?.length || 0);
    if (existingChildren && existingChildren.length >= 3) {
      console.log('Error: Límite alcanzado');
      return res.status(403).json({ error: 'Límite de 3 niños por padre alcanzado' });
    }

    // Insertar niño
    console.log('Intentando insertar niño...');
    const { data: newChild, error: insertError } = await supabase
      .from('children')
      .insert([{ name, birth_date, gender }])
      .select()
      .single();

    if (insertError) {
      console.log('ERROR AL INSERTAR NIÑO:');
      console.log(JSON.stringify(insertError, null, 2));
      return res.status(500).json({ error: 'Error al crear niño: ' + insertError.message });
    }

    console.log('Niño insertado:', newChild);

    // Crear relación
    const { error: relationError } = await supabase
      .from('user_children')
      .insert([{ user_id, child_id: newChild.id }]);

    if (relationError) {
      console.log('ERROR AL CREAR RELACIÓN:');
      console.log(JSON.stringify(relationError, null, 2));
      await supabase.from('children').delete().eq('id', newChild.id);
      return res.status(500).json({ error: 'Error al vincular niño con padre' });
    }

    console.log('✅ Niño creado exitosamente');
    console.log('===============================');

    res.status(201).json({
      child_id: newChild.id,
      name: newChild.name,
      birth_date: newChild.birth_date,
      gender: newChild.gender,
      access_code: newChild.access_code,
      age: age,
      message: 'Niño creado exitosamente'
    });

  } catch (error) {
    console.error('Error en crear niño:', error);
    res.status(500).json({ error: 'Error interno del servidor: ' + error.message });
  }
});

// =====================================================
// CH-02: LISTAR MIS NIÑOS
// =====================================================
app.get('/api/children', verifyToken, async (req, res) => {
  try {
    const user_id = req.user.user_id;

    const { data: children, error } = await supabase
      .from('user_children')
      .select(`
        child_id,
        children (
          id,
          name,
          birth_date,
          gender,
          access_code,
          avatar_url,
          created_at
        )
      `)
      .eq('user_id', user_id);

    if (error) {
      return res.status(500).json({ error: 'Error al obtener niños' });
    }

    const formattedChildren = children.map(item => {
      const child = item.children;
      const birthDate = new Date(child.birth_date);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      return {
        child_id: child.id,
        name: child.name,
        age: age,
        birth_date: child.birth_date,
        gender: child.gender,
        access_code: child.access_code,
        avatar_url: child.avatar_url,
        created_at: child.created_at
      };
    });

    res.json(formattedChildren);

  } catch (error) {
    console.error('Error en listar niños:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// =====================================================
// CH-03: VER DETALLE DE NIÑO
// =====================================================
app.get('/api/children/:child_id', verifyToken, async (req, res) => {
  try {
    const { child_id } = req.params;
    const user_id = req.user.user_id;

    const { data: relation, error: relationError } = await supabase
      .from('user_children')
      .select('child_id')
      .eq('user_id', user_id)
      .eq('child_id', child_id)
      .single();

    if (relationError || !relation) {
      return res.status(403).json({ error: 'No autorizado' });
    }

    const { data: child, error } = await supabase
      .from('children')
      .select('*')
      .eq('id', child_id)
      .single();

    if (error || !child) {
      return res.status(404).json({ error: 'Niño no encontrado' });
    }

    const birthDate = new Date(child.birth_date);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    res.json({
      child_id: child.id,
      name: child.name,
      age: age,
      birth_date: child.birth_date,
      gender: child.gender,
      access_code: child.access_code,
      avatar_url: child.avatar_url,
      created_at: child.created_at
    });

  } catch (error) {
    console.error('Error en detalle niño:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// =====================================================
// INICIAR SERVIDOR
// =====================================================
app.listen(PORT, () => {
  console.log(`✅ Servidor en http://localhost:${PORT}`);
});