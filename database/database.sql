<<<<<<< HEAD
CREATE DATABASE IF NOT EXISTS impulsiona_jovem;
USE impulsiona_jovem;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cursos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    descricao TEXT,
    categoria VARCHAR(100),
    link VARCHAR(500)
);

CREATE TABLE quiz_resultados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT,
    resultado VARCHAR(100) NOT NULL,
    pontuacao INT,
    data_resposta DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE SET NULL
=======
CREATE DATABASE IF NOT EXISTS impulsiona_jovem;
USE impulsiona_jovem;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE cursos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(150) NOT NULL,
    descricao TEXT,
    categoria VARCHAR(100),
    link VARCHAR(500)
);

CREATE TABLE quiz_resultados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT,
    resultado VARCHAR(100) NOT NULL,
    pontuacao INT,
    data_resposta DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE SET NULL
>>>>>>> 315d90e9e133d208e61867ca8064c5d13ffd90ce
);