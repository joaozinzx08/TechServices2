const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { listar, criar, atualizar, deletar } = require('../controllers/chamadosController');

// Configuração do Multer para salvamento de anexos na pasta 'uploads/'
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Rotas do CRUD (POST agora aceita o arquivo via Multer)
router.get('/', listar);
router.post('/', upload.single('anexo'), criar);
router.put('/:id', atualizar);
router.delete('/:id', deletar);

module.exports = router;