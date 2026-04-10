#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FRONTEND_DIR="$ROOT_DIR"
BACKEND_DIR="$(cd "$ROOT_DIR/../ida-backend" && pwd)"
COMPOSE_FILE="$ROOT_DIR/docker-compose.dev.yml"

repo_do() {
  local repo_path="$1"
  shift
  git -C "$repo_path" "$@"
}

ensure_branch_exists() {
  local repo_path="$1"
  local branch="$2"

  if repo_do "$repo_path" rev-parse --verify "$branch" >/dev/null 2>&1; then
    return 0
  fi

  repo_do "$repo_path" fetch origin "$branch" >/dev/null 2>&1 || true

  if repo_do "$repo_path" rev-parse --verify "origin/$branch" >/dev/null 2>&1; then
    repo_do "$repo_path" branch "$branch" "origin/$branch"
    return 0
  fi

  local base="main"
  if [[ "$branch" == feature/* ]]; then
    base="develop"
  fi

  repo_do "$repo_path" fetch origin "$base" >/dev/null 2>&1 || true
  if repo_do "$repo_path" rev-parse --verify "$base" >/dev/null 2>&1; then
    repo_do "$repo_path" branch "$branch" "$base"
  elif repo_do "$repo_path" rev-parse --verify "origin/$base" >/dev/null 2>&1; then
    repo_do "$repo_path" branch "$branch" "origin/$base"
  else
    echo "No pude crear '$branch' en $repo_path (falta rama base '$base')." >&2
    exit 1
  fi
}

switch_branch_both() {
  local branch="$1"
  ensure_branch_exists "$FRONTEND_DIR" "$branch"
  ensure_branch_exists "$BACKEND_DIR" "$branch"
  repo_do "$FRONTEND_DIR" checkout "$branch"
  repo_do "$BACKEND_DIR" checkout "$branch"
}

show_status() {
  echo "[frontend]"
  repo_do "$FRONTEND_DIR" status -sb
  echo
  echo "[backend]"
  repo_do "$BACKEND_DIR" status -sb
}

show_branches() {
  echo "[frontend]"
  repo_do "$FRONTEND_DIR" branch --all
  echo
  echo "[backend]"
  repo_do "$BACKEND_DIR" branch --all
}

push_current_branch() {
  local branch_front branch_back
  branch_front="$(repo_do "$FRONTEND_DIR" branch --show-current)"
  branch_back="$(repo_do "$BACKEND_DIR" branch --show-current)"

  repo_do "$FRONTEND_DIR" push -u origin "$branch_front"
  repo_do "$BACKEND_DIR" push -u origin "$branch_back"
}

case "${1:-}" in
  up)
    docker compose -f "$COMPOSE_FILE" up -d --build
    ;;
  down)
    docker compose -f "$COMPOSE_FILE" down
    ;;
  restart)
    docker compose -f "$COMPOSE_FILE" down
    docker compose -f "$COMPOSE_FILE" up -d --build
    ;;
  logs)
    docker compose -f "$COMPOSE_FILE" logs -f
    ;;
  ps)
    docker compose -f "$COMPOSE_FILE" ps
    ;;
  branch)
    case "${2:-}" in
      main)
        switch_branch_both "main"
        ;;
      develop)
        switch_branch_both "develop"
        ;;
      feature)
        if [[ -z "${3:-}" ]]; then
          echo "Uso: $0 branch feature <nombre>" >&2
          exit 1
        fi
        switch_branch_both "feature/$3"
        ;;
      ensure)
        ensure_branch_exists "$FRONTEND_DIR" "main"
        ensure_branch_exists "$FRONTEND_DIR" "develop"
        ensure_branch_exists "$BACKEND_DIR" "main"
        ensure_branch_exists "$BACKEND_DIR" "develop"
        echo "Ramas base verificadas en ambos repos."
        ;;
      status)
        show_status
        ;;
      list)
        show_branches
        ;;
      push)
        push_current_branch
        ;;
      *)
        echo "Uso: $0 branch {main|develop|feature <nombre>|ensure|status|list|push}" >&2
        exit 1
        ;;
    esac
    ;;
  *)
    cat <<EOF
Uso:
  $0 up                  Levanta db + backend + frontend con build
  $0 down                Baja contenedores
  $0 restart             Reinicia stack completo
  $0 logs                Logs en vivo
  $0 ps                  Estado de contenedores
  $0 branch ensure       Verifica/crea main y develop en ambos repos
  $0 branch main         Cambia ambos repos a main
  $0 branch develop      Cambia ambos repos a develop
  $0 branch feature N    Cambia/crea feature/N en ambos repos
  $0 branch status       git status -sb en ambos repos
  $0 branch list         Lista ramas en ambos repos
  $0 branch push         Push de rama actual en ambos repos
EOF
    exit 1
    ;;
esac
