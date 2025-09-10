# Image Upload Service

Um serviço profissional de upload e armazenamento de imagens construído com Node.js e Express, projetado para ser simples de usar, mas com arquitetura robusta.

## 🚀 Características

-   **Upload Seguro**: Aceita apenas imagens JPG, PNG e GIF com validação automática
-   **IDs Únicos**: Cada imagem recebe um identificador único para evitar conflitos
-   **Cache Inteligente**: Suas imagens carregam mais rápido com cache otimizado
-   **Código Organizado**: Estrutura limpa e fácil de manter e expandir
-   **Erros Amigáveis**: Mensagens claras quando algo dá errado, com logs detalhados
-   **Proteção Integrada**: Segurança robusta contra ataques e uploads maliciosos
-   **Rápido e Leve**: Compressão automática para melhor experiência do usuário

## 📋 Pré-requisitos

-   Node.js (versão 14 ou superior)
-   npm ou yarn

## 🔧 Instalação

1. Clone o repositório:

```bash
git clone https://github.com/whoissw/uploader
cd uploader
```

2. Instale as dependências:

```bash
npm install
```

3. Inicie o servidor:

```bash
npm start
```

O serviço estará disponível em `http://localhost:3000`

## 📁 Estrutura do Projeto

```
uploader/
├── config/
│   └── constants.js          # Configurações e constantes
├── controllers/
│   └── imageController.js    # Controladores de upload e servir imagens
├── middleware/
│   ├── errorHandler.js       # Tratamento global de erros
│   └── upload.js            # Configuração do Multer
├── routes/
│   └── imageRoutes.js       # Definição das rotas
├── utils/
│   └── fileUtils.js         # Utilitários para manipulação de arquivos
├── files/                   # Diretório de armazenamento das imagens
├── index.js                 # Arquivo principal da aplicação
└── package.json
```

## 🌐 API Endpoints

### Upload de Imagem (Arquivo)

**POST** `/upload`

Faz o upload de uma imagem através de arquivo e retorna informações sobre o arquivo salvo.

**Parâmetros:**

-   `image` (file): Arquivo de imagem (JPG, PNG ou GIF)

**Exemplo de uso com Bruno/Postman:**

-   Método: POST
-   URL: `http://localhost:3000/upload`
-   Body: Form-data
-   Campo: `image` (tipo: File)

### Upload de Imagem (URL)

**POST** `/upload-url`

Faz o upload de uma imagem através de URL e retorna informações sobre o arquivo salvo.

**Parâmetros:**

-   `url` (string): URL da imagem (deve terminar com .jpg, .jpeg, .png ou .gif)

**Exemplo de uso com Bruno/Postman:**

-   Método: POST
-   URL: `http://localhost:3000/upload-url`
-   Body: JSON
-   Exemplo:

```json
{
    "url": "https://example.com/imagem.jpg"
}
```

**Resposta de Sucesso (200) - Upload por Arquivo:**

```json
{
    "success": true,
    "message": "Imagem salva com sucesso",
    "data": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "filename": "550e8400-e29b-41d4-a716-446655440000.jpg",
        "format": "jpg",
        "size": 245760,
        "mimetype": "image/jpeg",
        "uploadedAt": "2024-01-15T10:30:00.000Z"
    }
}
```

**Resposta de Sucesso (200) - Upload por URL:**

```json
{
    "success": true,
    "message": "Imagem salva com sucesso",
    "data": {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "filename": "550e8400-e29b-41d4-a716-446655440000.jpg",
        "format": "jpg",
        "size": 245760,
        "mimetype": "image/jpeg",
        "originalUrl": "https://example.com/imagem.jpg",
        "uploadedAt": "2024-01-15T10:30:00.000Z"
    }
}
```

**Respostas de Erro (400):**

```json
{
    "success": false,
    "error": "Nenhuma imagem foi enviada"
}
```

```json
{
    "success": false,
    "error": "URL da imagem é obrigatória"
}
```

```json
{
    "success": false,
    "error": "URL deve apontar para uma imagem válida (JPG, PNG ou GIF)"
}
```

### Servir Imagem

**GET** `/image/:filename`

Serve uma imagem previamente enviada.

**Parâmetros:**

-   `filename` (string): Nome do arquivo retornado no upload

**Exemplo:**

```
GET http://localhost:3000/image/550e8400-e29b-41d4-a716-446655440000.jpg
```

**Resposta:**

-   Imagem binária com headers apropriados
-   Cache headers para otimização
-   ETag para cache condicional

### Health Check

**GET** `/health`

Verifica o status do serviço.

**Resposta:**

```json
{
    "success": true,
    "message": "Service is healthy",
    "timestamp": "2024-01-15T10:30:00.000Z",
    "uptime": 3600.5
}
```

## ⚙️ Configuração

As configurações podem ser ajustadas no arquivo `config/constants.js`:

```javascript
const CONFIG = {
    PORT: process.env.PORT || 3000, // Porta do servidor
    UPLOAD_LIMIT: "50mb", // Limite de upload
    UPLOAD_DIR: "files", // Diretório de armazenamento
    CACHE_MAX_AGE: 31536000, // Cache em segundos (1 ano)
};
```

## 🔒 Segurança

-   **Validação de Tipo**: Apenas JPG, PNG e GIF são aceitos
-   **Limite de Tamanho**: Máximo de 50MB por arquivo
-   **Sanitização**: Validação de nomes de arquivo
-   **Headers de Segurança**: Helmet.js para proteção
-   **CORS**: Configurado para cross-origin requests

## 🚦 Códigos de Status

| Status | Descrição                |
| ------ | ------------------------ |
| 200    | Sucesso                  |
| 304    | Not Modified (cache hit) |
| 400    | Requisição inválida      |
| 404    | Arquivo não encontrado   |
| 500    | Erro interno do servidor |

## 📊 Logging

O sistema registra automaticamente:

-   Erros de aplicação com stack trace
-   Informações de requisição (URL, método, timestamp)
-   Erros de stream de arquivo
-   Status de inicialização do servidor

## 🧪 Testando com Bruno

### 1. Upload de Imagem por Arquivo:

-   Método: POST
-   URL: `http://localhost:3000/upload`
-   Body: Multipart Form
-   Campo: `image` (selecione um arquivo de imagem)

### 2. Upload de Imagem por URL:

-   Método: POST
-   URL: `http://localhost:3000/upload-url`
-   Body: JSON
-   Conteúdo:

```json
{
    "url": "https://picsum.photos/800/600.jpg"
}
```

### 3. Visualizar Imagem:

-   Método: GET
-   URL: `http://localhost:3000/image/[filename]`
-   Use o filename retornado no upload

## 🔧 Desenvolvimento

### Script Disponível

```bash
npm start          # Inicia o servidor
```

### Adicionando Novos Recursos

1. **Novos Endpoints**: Adicione em `routes/imageRoutes.js`
2. **Lógica de Negócio**: Implemente em `controllers/`
3. **Utilitários**: Adicione em `utils/`
4. **Configurações**: Modifique `config/constants.js`

## 🐛 Tratamento de Erros

O sistema possui tratamento robusto de erros:

-   **Erros de Upload**: Arquivo muito grande, tipo inválido
-   **Erros de Arquivo**: Arquivo não encontrado, permissões
-   **Erros de Sistema**: Problemas de I/O, memória
-   **Erros de Validação**: Dados inválidos, formato incorreto

## 📈 Performance

-   **Streaming**: Arquivos são servidos via stream para economia de memória
-   **Cache**: Headers otimizados para cache do navegador
-   **Compressão**: Gzip automático para respostas
-   **ETag**: Cache condicional baseado em filename

## 🆘 Suporte

Se encontrar algum problema ou tiver dúvidas:

1. Verifique os logs do servidor
2. Confirme se o arquivo está no formato correto
3. Verifique se o serviço está rodando na porta correta
4. Teste o endpoint `/health` para verificar o status

---
