# Pentatonic King

Jogo musical onde você toca seu instrumento e escala a torre usando escalas pentatônicas.

## Dependências

- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/) (já incluso no Docker Desktop)
- [Make](https://www.gnu.org/software/make/) (geralmente já vem instalado no Linux/macOS)

### Instalação rápida das dependências

**Ubuntu/Debian:**

```bash
sudo apt update && sudo apt install -y docker.io docker-compose-v2 make
```

**Fedora:**

```bash
sudo dnf install -y docker docker-compose make
```

**macOS (com Homebrew):**

```bash
brew install --cask docker  # Docker Desktop já inclui compose
brew install make
```

**Windows:**

Instale o [Docker Desktop](https://www.docker.com/products/docker-desktop/) e o [Make via Chocolatey](https://community.chocolatey.org/packages/make):

```powershell
choco install make
```

## Como rodar

```bash
# Subir o servidor (porta 8080)
make up

# Acessar no navegador
# http://localhost:8080

# Ver logs
make logs

# Rebuildar (após mudanças no Dockerfile)
make build

# Reiniciar
make restart

# Parar
make down
```

## Comandos do Makefile

| Comando        | Descrição                              |
| -------------- | -------------------------------------- |
| `make up`      | Sobe o container em background         |
| `make down`    | Para e remove o container              |
| `make build`   | Rebuild e sobe o container             |
| `make restart` | Reinicia o container                   |
| `make logs`    | Mostra logs em tempo real              |

## Rodando sem Docker

Como é uma aplicação estática (HTML/JS/CSS), você pode servir com qualquer servidor HTTP:

```bash
# Com Python
python3 -m http.server 8080

# Com Node.js (npx)
npx serve -l 8080
```

Depois acesse `http://localhost:8080`.
