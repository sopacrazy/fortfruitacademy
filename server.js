import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";
import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";

// --- CONFIGURAÇÃO DO DIRETÓRIO ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());
app.use(cors());

// --- CONEXÃO COM O BANCO ---
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// ==========================================================
// --- ROTAS DA API ---
// ==========================================================

// 1. Rota de Configurações (SETTINGS)
app.get("/settings", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM app_settings WHERE id = 1");
    if (rows.length > 0) {
      res.json(rows[0]);
    } else {
      res.json({
        company_name: "Empresa Padrão",
        portal_name: "Portal",
        primary_color: "#10b981",
        secondary_color: "#059669",
        welcome_title: "Bem-vindo",
        welcome_subtitle: "Acesso restrito",
        logo_icon: "BookText",
        welcome_video_url: "",
        always_show_welcome: 1,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: "Erro ao carregar configurações" });
  }
});

app.put("/settings", async (req, res) => {
  const {
    company_name,
    portal_name,
    primary_color,
    secondary_color,
    welcome_title,
    welcome_subtitle,
    logo_icon,
    welcome_video_url,
    always_show_welcome, // <--- NOVO CAMPO DE CONTROLE
  } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE app_settings SET 
             company_name = ?, portal_name = ?, primary_color = ?, 
             secondary_color = ?, welcome_title = ?, welcome_subtitle = ?, logo_icon = ?, welcome_video_url = ?, always_show_welcome = ?
             WHERE id = 1`,
      [
        company_name,
        portal_name,
        primary_color,
        secondary_color,
        welcome_title,
        welcome_subtitle,
        logo_icon,
        welcome_video_url,
        always_show_welcome,
      ]
    );

    if (result.affectedRows === 0) {
      await pool.query(
        `INSERT INTO app_settings (id, company_name, portal_name, primary_color, secondary_color, welcome_title, welcome_subtitle, logo_icon, welcome_video_url, always_show_welcome)
                 VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          company_name,
          portal_name,
          primary_color,
          secondary_color,
          welcome_title,
          welcome_subtitle,
          logo_icon,
          welcome_video_url,
          always_show_welcome,
        ]
      );
    }
    res.send({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: "Erro ao salvar configurações" });
  }
});

// 2. Login (Atualizado para retornar se já viu o vídeo)
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await pool.query(
      "SELECT * FROM users WHERE username = ? AND password = ?",
      [username, password]
    );
    if (rows.length > 0) {
      const user = rows[0];
      res.send({
        success: true,
        user: user.username,
        role: user.role,
        has_seen_welcome: user.has_seen_welcome, // <--- ENVIA O STATUS PRO FRONT
      });
    } else {
      res.status(401).send({ message: "Credenciais inválidas" });
    }
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
});

// 3. Buscar TUDO (Módulos + Vídeos + Documentos)
app.get("/modules", async (req, res) => {
  try {
    const [modules] = await pool.query("SELECT * FROM modules");
    const [videos] = await pool.query(
      "SELECT * FROM videos ORDER BY order_index ASC, id ASC"
    );
    const [documents] = await pool.query("SELECT * FROM documents");

    const mappedVideos = videos.map((v) => ({
      id: v.id,
      module_id: v.module_id,
      title: v.title,
      description: v.description,
      duration: v.duration,
      category: v.category,
      thumbnailUrl: v.thumbnail_url,
      videoUrl: v.video_url,
    }));

    const mappedDocuments = documents.map((d) => ({
      id: d.id,
      module_id: d.module_id,
      title: d.title,
      type: d.type,
      url: d.url,
    }));

    const fullData = modules.map((mod) => ({
      ...mod,
      videos: mappedVideos.filter((v) => v.module_id === mod.id),
      documents: mappedDocuments.filter((d) => d.module_id === mod.id),
    }));

    res.json(fullData);
  } catch (error) {
    console.error(error);
    res.status(500).send("Erro ao carregar módulos");
  }
});

// 4. Rotas de Departamentos (Módulos)
app.post("/modules", async (req, res) => {
  const { id, name, description, iconName, color } = req.body;
  try {
    await pool.query(
      "INSERT INTO modules (id, name, description, iconName, color) VALUES (?, ?, ?, ?, ?)",
      [id.toUpperCase(), name, description, iconName, color]
    );
    res.send({ success: true });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(400)
        .send({ error: "Já existe um departamento com este ID/Sigla." });
    }
    console.error(error);
    res.status(500).send({ error: "Erro ao criar departamento" });
  }
});

app.put("/modules/:id", async (req, res) => {
  const { id } = req.params;
  const { name, description, iconName, color } = req.body;
  try {
    await pool.query(
      "UPDATE modules SET name = ?, description = ?, iconName = ?, color = ? WHERE id = ?",
      [name, description, iconName, color, id]
    );
    res.send({ success: true });
  } catch (error) {
    res.status(500).send({ error: "Erro ao atualizar departamento" });
  }
});

app.delete("/modules/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM videos WHERE module_id = ?", [id]);
    await pool.query("DELETE FROM documents WHERE module_id = ?", [id]);
    await pool.query("DELETE FROM modules WHERE id = ?", [id]);
    res.send({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: "Erro ao excluir departamento" });
  }
});

// 5. Adicionar Conteúdo
app.post("/content", async (req, res) => {
  const { moduleId, type, data } = req.body;
  try {
    if (type === "video") {
      await pool.query(
        "INSERT INTO videos (module_id, title, description, duration, thumbnail_url, video_url, category) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          moduleId,
          data.title,
          data.description,
          data.duration,
          data.thumbnailUrl,
          data.videoUrl,
          data.category,
        ]
      );
    } else {
      await pool.query(
        "INSERT INTO documents (module_id, title, type, url) VALUES (?, ?, ?, ?)",
        [moduleId, data.title, data.type, data.url]
      );
    }
    res.send({ success: true, message: "Conteúdo adicionado!" });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: "Erro ao salvar conteúdo" });
  }
});

// 6. Excluir Conteúdo
app.delete("/content/:type/:id", async (req, res) => {
  const { type, id } = req.params;
  try {
    let tableName = type === "video" ? "videos" : "documents";
    const [result] = await pool.query(`DELETE FROM ${tableName} WHERE id = ?`, [
      id,
    ]);
    if (result.affectedRows === 0) {
      return res
        .status(404)
        .send({ success: false, message: "Conteúdo não encontrado." });
    }
    res.send({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, error: "Erro ao excluir." });
  }
});

// 7. Reordenar Vídeos
app.post("/videos/reorder", async (req, res) => {
  const { updates } = req.body;
  try {
    for (const item of updates) {
      await pool.query("UPDATE videos SET order_index = ? WHERE id = ?", [
        item.order,
        item.id,
      ]);
    }
    res.send({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: "Erro ao reordenar" });
  }
});

// 8. Criar Usuários
app.post("/users", async (req, res) => {
  const { username, password, role, department } = req.body;
  try {
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE username = ?",
      [username]
    );
    if (existing.length > 0)
      return res.status(409).send({ message: "Usuário existe." });

    await pool.query(
      "INSERT INTO users (username, password, role, department) VALUES (?, ?, ?, ?)",
      [username, password, role, department]
    );
    res.send({ success: true });
  } catch (error) {
    res.status(500).send({ error: "Erro ao criar usuário." });
  }
});

// 9. Listar Usuários
app.get("/users", async (req, res) => {
  try {
    const [users] = await pool.query(
      "SELECT id, username, role, department FROM users ORDER BY username ASC"
    );
    res.json(users);
  } catch (error) {
    res.status(500).send({ error: "Erro ao listar usuários" });
  }
});

// 10. Editar Usuário
app.put("/users/:id", async (req, res) => {
  const { id } = req.params;
  const { username, password, role, department } = req.body;

  try {
    if (password && password.trim() !== "") {
      await pool.query(
        "UPDATE users SET username = ?, password = ?, role = ?, department = ? WHERE id = ?",
        [username, password, role, department, id]
      );
    } else {
      await pool.query(
        "UPDATE users SET username = ?, role = ?, department = ? WHERE id = ?",
        [username, role, department, id]
      );
    }
    res.send({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).send({ error: "Erro ao atualizar usuário" });
  }
});

// 11. Excluir Usuário
app.delete("/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM users WHERE id = ?", [id]);
    res.send({ success: true });
  } catch (error) {
    res.status(500).send({ error: "Erro ao excluir usuário" });
  }
});

// 12. NOVA ROTA: Confirmar que usuário viu o vídeo
app.post("/users/ack-welcome", async (req, res) => {
  const { username } = req.body;
  try {
    await pool.query(
      "UPDATE users SET has_seen_welcome = 1 WHERE username = ?",
      [username]
    );
    res.send({ success: true });
  } catch (error) {
    res.status(500).send({ error: "Erro ao atualizar status do vídeo" });
  }
});

// ==========================================================
// --- SERVIR O FRONTEND ---
// ==========================================================

app.use(express.static(path.join(__dirname, "dist")));

app.use((req, res, next) => {
  if (res.headersSent) return next();
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

// --- INICIALIZAÇÃO ---
async function startServer() {
  try {
    const connection = await pool.getConnection();
    connection.release();
    console.log(`✅ MySQL conectado!`);

    const PORT = process.env.PORT || 3005;
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Falha na conexão com MySQL:", error.message);
  }
}

startServer();
