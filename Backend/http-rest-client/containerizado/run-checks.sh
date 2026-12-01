#!/usr/bin/env bash
# Verificacao automatizada da API em Docker Compose para o UC03.
# Uso: ./http-rest-client/containerizado/run-checks.sh [--durability]
# --durability reinicia somente api e verifica o ultimo registro criado.
set -u

BASE="${BASE_URL:-http://localhost:3000}"
DURABILITY=0
UC26_READONLY=0
UC27_READONLY=0
UC28_READONLY=0
UC02_READONLY=0
UC04_READONLY=0
UC08_READONLY=0
UC09_READONLY=0
UC10_READONLY=0
UC05_READONLY=0
UC06_READONLY=0
UC07_READONLY=0
UC11_READONLY=0
pass=0
fail=0

if [ "${1:-}" = "--durability" ]; then
  DURABILITY=1
elif [ "${1:-}" = "--uc26-readonly" ]; then
  UC26_READONLY=1
elif [ "${1:-}" = "--uc27-readonly" ]; then
  UC27_READONLY=1
elif [ "${1:-}" = "--uc28-readonly" ]; then
  UC28_READONLY=1
elif [ "${1:-}" = "--uc02-readonly" ]; then
  UC02_READONLY=1
elif [ "${1:-}" = "--uc04-readonly" ]; then
  UC04_READONLY=1
elif [ "${1:-}" = "--uc08-readonly" ]; then
  UC08_READONLY=1
elif [ "${1:-}" = "--uc09-readonly" ]; then
  UC09_READONLY=1
elif [ "${1:-}" = "--uc10-readonly" ]; then
  UC10_READONLY=1
elif [ "${1:-}" = "--uc05-readonly" ]; then
  UC05_READONLY=1
elif [ "${1:-}" = "--uc06-readonly" ]; then
  UC06_READONLY=1
elif [ "${1:-}" = "--uc07-readonly" ]; then
  UC07_READONLY=1
elif [ "${1:-}" = "--uc11-readonly" ]; then
  UC11_READONLY=1
fi

cd "$(dirname "$0")/../.." || exit 1

check() {
  local description="$1"
  local expected="$2"
  local obtained="$3"
  if [ "$expected" = "$obtained" ]; then
    printf 'ok    %s (esperado=%s, obtido=%s)\n' "$description" "$expected" "$obtained"
    pass=$((pass + 1))
  else
    printf 'FALHA %s (esperado=%s, obtido=%s)\n' "$description" "$expected" "$obtained"
    fail=$((fail + 1))
  fi
}

status() {
  curl --silent --show-error --max-time 10 -o /dev/null -w '%{http_code}' "$@"
}

parse_list_response() {
  powershell.exe -NoProfile -Command '
$json = [Console]::In.ReadToEnd()
try {
  if ([string]::IsNullOrWhiteSpace($json)) {
    throw "Empty JSON response"
  }
  $body = ConvertFrom-Json -InputObject $json -ErrorAction Stop
  if ($null -eq $body) {
    throw "Invalid JSON response"
  }
  $topKeys = @($body.PSObject.Properties.Name | Sort-Object) -join ","
  $envelope = if ($topKeys -eq "items,limit,page,total") { "valid" } else { "invalid" }
  $items = @($body.items)
  $itemContract = "valid"
  $extraProperty = "absent"

  if ($items.Count -eq 0) {
    $itemContract = "empty"
  }

  foreach ($item in $items) {
    $itemKeys = @($item.PSObject.Properties.Name | Sort-Object) -join ","
    $date = [DateTimeOffset]::MinValue
    $dateValid = [DateTimeOffset]::TryParseExact(
      [string]$item.date,
      "yyyy-MM-ddTHH:mm:ss.fffZ",
      [Globalization.CultureInfo]::InvariantCulture,
      [Globalization.DateTimeStyles]::AssumeUniversal,
      [ref]$date
    )
    if ($itemKeys -ne "date,eventId,location,name,status" -or
        $item.status -notin @("published", "in_organization") -or
        [string]::IsNullOrWhiteSpace([string]$item.eventId) -or
        [string]::IsNullOrWhiteSpace([string]$item.name) -or
        [string]::IsNullOrWhiteSpace([string]$item.location) -or
        -not $dateValid) {
      $itemContract = "invalid"
    }
    if (@($item.PSObject.Properties.Name) -contains "campoExtra") {
      $extraProperty = "present"
    }
  }

  [Console]::Write((@(
    $envelope,
    $itemContract,
    $extraProperty,
    [string]($items.Count -eq 0),
    [string]$body.page,
    [string]$body.limit,
    [string]$body.total
  ) -join "|"))
} catch {
  [Console]::Write("invalid|invalid|invalid|invalid|||")
  exit 2
}
' < "$1"
}

sql() {
  local event_id="$1"
  local ps_script
  local encoded

  if [[ ! "$event_id" =~ ^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$ ]]; then
    return 2
  fi

  ps_script="$(cat <<POWERSHELL
\$eventId = '$event_id'
if (\$eventId -notmatch '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$') {
  Write-Error 'Invalid event id.'
  exit 2
}

\$userOutput = & docker compose exec -T postgres printenv POSTGRES_USER
\$userExit = \$LASTEXITCODE
\$postgresUser = (\$userOutput -join '').Trim()
if (\$userExit -ne 0 -or [string]::IsNullOrWhiteSpace(\$postgresUser)) {
  Write-Error 'Unable to read PostgreSQL user from the container environment.'
  exit 1
}

\$databaseOutput = & docker compose exec -T postgres printenv POSTGRES_DB
\$databaseExit = \$LASTEXITCODE
\$postgresDatabase = (\$databaseOutput -join '').Trim()
if (\$databaseExit -ne 0 -or [string]::IsNullOrWhiteSpace(\$postgresDatabase)) {
  Write-Error 'Unable to read PostgreSQL database from the container environment.'
  exit 1
}

\$query = [string]::Format('SELECT to_jsonb(e)::text FROM events AS e WHERE to_jsonb(e)->>''eventId'' = ''{0}'';', \$eventId)
& docker compose exec -T postgres psql -X -v ON_ERROR_STOP=1 -qAt -U \$postgresUser -d \$postgresDatabase -c \$query
exit \$LASTEXITCODE
POWERSHELL
)"
  encoded="$(printf '%s' "$ps_script" | iconv -f UTF-8 -t UTF-16LE | base64 | tr -d '\r\n')" || return 1
  powershell.exe -NoProfile -EncodedCommand "$encoded"
}

uc27_checks() {
  local unknown_status invalid_status legacy_status nested_status
  unknown_status="$(status "$BASE/events/00000000-0000-4000-8000-000000000999")"
  check 'UC27 UUID sem evento 404' '404' "$unknown_status"
  invalid_status="$(status "$BASE/events/abc")"
  check 'UC27 identificador nao UUID 400' '400' "$invalid_status"
  legacy_status="$(status "$BASE/events/rota-inexistente-uc26")"
  check 'UC27 antiga rota inexistente UC26 agora 400' '400' "$legacy_status"
  nested_status="$(status "$BASE/events/00000000-0000-4000-8000-000000000999/inexistente")"
  check 'UC27 rota aninhada inexistente 404' '404' "$nested_status"
}

patch_status() {
  curl --silent --show-error --max-time 10 -o /dev/null -w '%{http_code}' \
    -X PATCH -H 'Content-Type: application/json' -d "$2" "$1"
}

# Checagens UC28 que nao gravam: todas falham antes de chegar ao save.
uc28_readonly_checks() {
  local unknown="$BASE/events/00000000-0000-4000-8000-000000000999"
  check 'UC28 eventId nao UUID 400' '400' "$(patch_status "$BASE/events/abc" '{"name":"UC28"}')"
  check 'UC28 evento inexistente 404' '404' "$(patch_status "$unknown" '{"name":"UC28"}')"
  check 'UC28 nome ausente 400' '400' "$(patch_status "$unknown" '{}')"
  check 'UC28 nome vazio 400' '400' "$(patch_status "$unknown" '{"name":""}')"
  check 'UC28 nome nao string 400' '400' "$(patch_status "$unknown" '{"name":123}')"
}

put_status() {
  curl --silent --show-error --max-time 10 -o /dev/null -w '%{http_code}' \
    -X PUT -H 'Content-Type: application/json' -d "$2" "$1"
}

post_status() {
  curl --silent --show-error --max-time 10 -o /dev/null -w '%{http_code}' \
    -X POST -H 'Content-Type: application/json' -d "$2" "$1"
}

UC02_VALID_PLANNING='{"date":"2026-11-24T18:00:00.000Z","location":"Ginasio UTFPR","budget":5000,"responsibles":["Diretoria"],"activities":["Futsal"]}'

# Checagens UC02 que nao gravam: todas falham antes de chegar ao save.
uc02_readonly_checks() {
  local unknown="$BASE/events/00000000-0000-4000-8000-000000000999/planning"
  check 'UC02 eventId nao UUID 400' '400' "$(put_status "$BASE/events/abc/planning" '{}')"
  check 'UC02 evento inexistente 404' '404' "$(put_status "$unknown" "$UC02_VALID_PLANNING")"
  check 'UC02 data invalida 400' '400' "$(put_status "$unknown" '{"date":"amanha"}')"
  check 'UC02 orcamento nao numerico 400' '400' "$(put_status "$unknown" '{"budget":"5000"}')"
}

# Checagens UC04 que nao gravam.
UC04_VALID_SALES='{"ticketPrice":25,"salesDeadline":"2099-05-31T23:59:00.000Z"}'

uc04_readonly_checks() {
  local unknown="$BASE/events/00000000-0000-4000-8000-000000000999/start-sales"
  check 'UC04 eventId nao UUID 400' '400' "$(patch_status "$BASE/events/abc/start-sales" "$UC04_VALID_SALES")"
  check 'UC04 evento inexistente 404' '404' "$(patch_status "$unknown" "$UC04_VALID_SALES")"
  check 'UC04 preco nao numerico 400' '400' "$(patch_status "$unknown" '{"ticketPrice":"25"}')"
  check 'UC04 prazo invalido 400' '400' "$(patch_status "$unknown" '{"salesDeadline":"amanha"}')"
}

# Checagens UC08 que nao gravam.
uc08_readonly_checks() {
  local unknown="$BASE/events/00000000-0000-4000-8000-000000000999/reschedule"
  check 'UC08 eventId nao UUID 400' '400' "$(patch_status "$BASE/events/abc/reschedule" '{"reason":"weather"}')"
  check 'UC08 evento inexistente 404' '404' "$(patch_status "$unknown" '{"reason":"weather"}')"
  check 'UC08 motivo nao string 400' '400' "$(patch_status "$unknown" '{"reason":1}')"
}

# Checagens UC09 que nao gravam.
uc09_readonly_checks() {
  local unknown="$BASE/events/00000000-0000-4000-8000-000000000999/cancel"
  check 'UC09 eventId nao UUID 400' '400' "$(patch_status "$BASE/events/abc/cancel" '{"reason":"budget"}')"
  check 'UC09 evento inexistente 404' '404' "$(patch_status "$unknown" '{"reason":"budget"}')"
  check 'UC09 motivo nao string 400' '400' "$(patch_status "$unknown" '{"reason":1}')"
}

uc11_readonly_checks() {
  local unknown="$BASE/events/00000000-0000-4000-8000-000000000999/financial-closing"
  check 'UC11 eventId nao UUID 400' '400' \
    "$(post_status "$BASE/events/abc/financial-closing" '{"expensesTotal":0}')"
  check 'UC11 evento inexistente 404' '404' \
    "$(post_status "$unknown" '{"expensesTotal":0}')"
  check 'UC11 despesas com tipo invalido 400' '400' \
    "$(post_status "$unknown" '{"expensesTotal":"10.00"}')"
}

uc10_readonly_checks() {
  local unknown="$BASE/events/00000000-0000-4000-8000-000000000999/held"
  check 'UC10 eventId nao UUID 400' '400' "$(patch_status "$BASE/events/abc/held" '{}')"
  check 'UC10 evento inexistente 404' '404' "$(patch_status "$unknown" '{}')"
}

uc05_readonly_checks() {
  local unknown="$BASE/events/00000000-0000-4000-8000-000000000999/tickets"
  check 'UC05 eventId nao UUID 400' '400' \
    "$(post_status "$BASE/events/abc/tickets" '{"name":"Ana","email":"ana@example.com"}')"
  check 'UC05 evento inexistente 404' '404' \
    "$(post_status "$unknown" '{"name":"Ana","email":"ana@example.com"}')"
  check 'UC05 e-mail invalido 400' '400' \
    "$(post_status "$unknown" '{"name":"Ana","email":"invalido"}')"
}

uc06_readonly_checks() {
  check 'UC06 IDs nao UUID 400' '400' \
    "$(patch_status "$BASE/events/abc/tickets/not-a-uuid/confirm" '{}')"
  check 'UC06 ingresso inexistente 404' '404' \
    "$(patch_status "$BASE/events/00000000-0000-4000-8000-000000000005/tickets/00000000-0000-4000-8000-000000000099/confirm" '{}')"
}

uc07_readonly_checks() {
  local unknown="$BASE/events/00000000-0000-4000-8000-000000000999"
  check 'UC07 eventId nao UUID 400' '400' \
    "$(status "$BASE/events/abc/tasks")"
  check 'UC07 descricao com tipo invalido 400' '400' \
    "$(post_status "$unknown/tasks" '{"description":123}')"
  check 'UC07 evento inexistente 404' '404' \
    "$(status "$unknown/tasks")"
}

if [ "$UC09_READONLY" -eq 1 ]; then
  printf 'UC09 - VERIFICACAO SEM GRAVACAO\n'
  uc09_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC11_READONLY" -eq 1 ]; then
  printf 'UC11 - VERIFICACAO SEM GRAVACAO\n'
  uc11_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC10_READONLY" -eq 1 ]; then
  printf 'UC10 - VERIFICACAO SEM GRAVACAO\n'
  uc10_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC05_READONLY" -eq 1 ]; then
  printf 'UC05 - VERIFICACAO SEM GRAVACAO\n'
  uc05_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC06_READONLY" -eq 1 ]; then
  printf 'UC06 - VERIFICACAO SEM GRAVACAO\n'
  uc06_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC07_READONLY" -eq 1 ]; then
  printf 'UC07 - VERIFICACAO SEM GRAVACAO\n'
  uc07_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC08_READONLY" -eq 1 ]; then
  printf 'UC08 - VERIFICACAO SEM GRAVACAO\n'
  uc08_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC04_READONLY" -eq 1 ]; then
  printf 'UC04 - VERIFICACAO SEM GRAVACAO\n'
  uc04_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC02_READONLY" -eq 1 ]; then
  printf 'UC02 - VERIFICACAO SEM GRAVACAO\n'
  uc02_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC28_READONLY" -eq 1 ]; then
  printf 'UC28 - VERIFICACAO SEM GRAVACAO\n'
  uc28_readonly_checks
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC27_READONLY" -eq 1 ]; then
  printf 'UC27 - VERIFICACAO SOMENTE LEITURA
'
  uc27_checks
  printf '
Resultado: %d ok, %d falha(s)
' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

if [ "$UC26_READONLY" -eq 1 ]; then
  printf 'UC26 - VERIFICACAO SOMENTE LEITURA\n'
  response_file="$(mktemp)" || exit 1
  trap 'rm -f "$response_file"' EXIT

  listing_status="$(curl --silent --show-error --max-time 10 \
    -o "$response_file" -w '%{http_code}' "$BASE/events")"
  check 'GET /events' '200' "$listing_status"
  listing_values="$(parse_list_response "$response_file")"
  listing_parse_status=$?
  IFS='|' read -r envelope item_contract extra_property no_items listing_page listing_limit listing_total <<< "$listing_values"
  check 'resposta de listagem JSON valida' '0' "$listing_parse_status"
  check 'campos do envelope' 'valid' "$envelope"
  if [ "$item_contract" = 'valid' ] || [ "$item_contract" = 'empty' ]; then
    item_contract_result='valid-or-empty'
  else
    item_contract_result='invalid'
  fi
  check 'campos exatos dos itens' 'valid-or-empty' "$item_contract_result"
  check 'campo extra ausente' 'absent' "$extra_property"
  check 'pagina padrao' '1' "$listing_page"
  check 'limite padrao' '20' "$listing_limit"
  maximum_limit_status="$(status "$BASE/events?limit=100")"
  check 'limit maximo 100' '200' "$maximum_limit_status"

  invalid_page_status="$(status "$BASE/events?page=0")"
  check 'page invalido 400' '400' "$invalid_page_status"
  invalid_limit_status="$(status "$BASE/events?limit=101")"
  check 'limit invalido 400' '400' "$invalid_limit_status"

  beyond_status="$(curl --silent --show-error --max-time 10 \
    -o "$response_file" -w '%{http_code}' \
    "$BASE/events?page=999999&limit=20")"
  check 'pagina alem do fim 200' '200' "$beyond_status"
  beyond_values="$(parse_list_response "$response_file")"
  beyond_parse_status=$?
  IFS='|' read -r beyond_envelope beyond_items beyond_extra beyond_empty beyond_page beyond_limit beyond_total <<< "$beyond_values"
  check 'resposta da pagina alem do fim valida' '0' "$beyond_parse_status"
  check 'pagina alem do fim sem itens' 'True' "$beyond_empty"
  check 'numero da pagina solicitada' '999999' "$beyond_page"

  # CA-UC27-09: /events/rota-inexistente-uc26 agora e GET /events/:eventId (400).
  missing_status="$(status "$BASE/events/00000000-0000-4000-8000-000000000999/inexistente")"
  check 'rota inexistente continua 404' '404' "$missing_status"
  printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
  [ "$fail" -eq 0 ]
  exit $?
fi

printf 'SERVICOS\n'
api_status="$(powershell.exe -NoProfile -Command 'docker compose ps api' 2>/dev/null | grep -c 'Up' || true)"
db_status="$(powershell.exe -NoProfile -Command 'docker compose ps postgres' 2>/dev/null | grep -c 'healthy' || true)"
check 'API em execução' '1' "$api_status"
check 'PostgreSQL saudável' '1' "$db_status"

printf '\nSMOKE\n'
smoke_status="$(status "$BASE/")"
check 'GET /' '200' "$smoke_status"
missing_status="$(status "$BASE/rota-inexistente-material-13")"
check 'rota inexistente' '404' "$missing_status"

printf '
CASO DE USO - UC27 BUSCAR EVENTO (somente GET)
'
uc27_checks

printf '\nMIGRATIONS\n'
migration_output="$(powershell.exe -NoProfile -Command 'docker compose run --rm --no-deps api pnpm migration:show:prod; exit $LASTEXITCODE' 2>&1)"
migration_status=$?
check 'consulta de migrations executada' '0' "$migration_status"
if [ "$migration_status" -eq 0 ]; then
  pending_count="$(printf '%s\n' "$migration_output" | awk 'index($0, "[ ]") { count++ } END { print count + 0 }')"
  check 'nenhuma migration pendente' '0' "$pending_count"
else
  printf 'Consulta de migrations falhou (exit=%s).\n' "$migration_status"
fi

printf '\nCASO DE USO - CADASTRO UTILIZADO NO UC03\n'
empty_status="$(curl --silent --show-error --max-time 10 -o /dev/null -w '%{http_code}' \
  -H 'Content-Type: application/json' -d '{}' "$BASE/events")"
check 'campo ausente 400' '400' "$empty_status"

spaces_status="$(curl --silent --show-error --max-time 10 -o /dev/null -w '%{http_code}' \
  -H 'Content-Type: application/json' -d '{"name":"   "} ' "$BASE/events")"
check 'nome só com espaços 422' '422' "$spaces_status"

non_string_status="$(curl --silent --show-error --max-time 10 -o /dev/null -w '%{http_code}' \
  -H 'Content-Type: application/json' -d '{"name":123}' "$BASE/events")"
check 'nome não string 400' '400' "$non_string_status"

response_file="$(mktemp)" || exit 1
trap 'rm -f "$response_file"' EXIT

created_http="$(curl --silent --show-error --max-time 10 -o "$response_file" -w '%{http_code}' \
  -H 'Content-Type: application/json' \
  -d '{"name":"Material 13 - UC03 - verificacao automatizada","campoExtra":"removido-pelo-whitelist"}' \
  "$BASE/events")"
response_values="$(powershell.exe -NoProfile -Command '
$json = [Console]::In.ReadToEnd()
if ([string]::IsNullOrWhiteSpace($json)) {
  [Console]::Write("INVALID_JSON||||||invalid")
  exit 2
}
try {
  $body = ConvertFrom-Json -InputObject $json -ErrorAction Stop
  $keys = @($body.PSObject.Properties.Name | Sort-Object) -join ","
  $extra = if (@($body.PSObject.Properties.Name) -contains "campoExtra") { "presente" } else { "ausente" }
  $date = [DateTimeOffset]::MinValue
  $dateValid = if ($body.createdAt -is [string] -and [DateTimeOffset]::TryParseExact([string]$body.createdAt, "yyyy-MM-ddTHH:mm:ss.fffZ", [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::AssumeUniversal, [ref]$date)) { "valid" } else { "invalid" }
  $fields = @($keys, [string]$body.eventId, [string]$body.status, [string]$body.createdAt, [string]$body.message, $extra, $dateValid)
  [Console]::Write($fields -join "|")
} catch {
  [Console]::Write("INVALID_JSON||||||invalid")
  exit 2
}
' < "$response_file")"
response_parse_status=$?
IFS='|' read -r response_keys created_id created_status created_at created_message extra_property created_at_valid <<< "$response_values"
check 'cadastro válido 201' '201' "$created_http"
check 'resposta HTTP JSON válida' '0' "$response_parse_status"
if [[ "$created_id" =~ ^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$ ]]; then
  id_valid='válido'
else
  id_valid='inválido'
fi
check 'identificador UUID recebido' 'válido' "$id_valid"
check 'campos exatos da resposta HTTP' 'createdAt,eventId,message,status' "$response_keys"
check 'campo extra ausente da resposta' 'ausente' "$extra_property"
check 'status da resposta' 'planning' "$created_status"
check 'createdAt em ISO-8601' 'valid' "$created_at_valid"
check 'mensagem da resposta' 'Evento cadastrado com sucesso.' "$created_message"

printf '\nBANCO\n'
if [ "$id_valid" = 'válido' ]; then
  row_before="$(sql "$created_id")"
  sql_before_status=$?
  row_before="${row_before//$'\r'/}"
  if [ "$sql_before_status" -eq 0 ] && [[ ! "$row_before" =~ ^\{.*\}$ ]]; then
    sql_before_status=1
  fi
  check 'consulta da linha criada' '0' "$sql_before_status"
  if [ "$sql_before_status" -eq 0 ] && [ -n "$row_before" ]; then
    check 'registro persistido no PostgreSQL' 'presente' 'presente'
  else
    check 'registro persistido no PostgreSQL' 'presente' 'ausente'
  fi
else
  row_before=''
  sql_before_status=1
  check 'registro persistido no PostgreSQL' 'presente' 'sem-identificador'
fi

printf '\nDIVULGACAO SEM DADOS PREPARADOS\n'
not_found_status="$(status "$BASE/events/00000000-0000-4000-8000-000000000000/publish" -X PATCH)"
check 'evento inexistente 404' '404' "$not_found_status"

if [ "$DURABILITY" -eq 1 ] && [ "$id_valid" = 'válido' ]; then
  printf '\nDURABILIDADE\n'
  powershell.exe -NoProfile -Command "docker compose restart api" >/dev/null
  restart_ok=0
  i=0
  while [ "$i" -lt 30 ]; do
    if [ "$(status "$BASE/")" = '200' ]; then
      restart_ok=1
      break
    fi
    i=$((i + 1))
    sleep 1
  done
  check 'API voltou após restart' '1' "$restart_ok"

  row_after="$(sql "$created_id")"
  sql_after_status=$?
  row_after="${row_after//$'\r'/}"
  if [ "$sql_after_status" -eq 0 ] && [[ ! "$row_after" =~ ^\{.*\}$ ]]; then
    sql_after_status=1
  fi
  check 'consulta da linha após restart' '0' "$sql_after_status"
  if [ "$sql_before_status" -eq 0 ] &&
     [ "$sql_after_status" -eq 0 ] &&
     [ -n "$row_before" ] &&
     [ "$row_before" = "$row_after" ]; then
    check 'registro após restart permanece idêntico' 'identico' 'identico'
  else
    check 'registro após restart permanece idêntico' 'identico' 'diferente-ou-ausente'
  fi
fi

# UC28 vem depois da durabilidade: a comparacao antes/depois do restart
# precisa da linha original. Altera apenas o evento criado por esta execucao.
printf '\nCASO DE USO - UC28 ALTERAR EVENTO\n'
uc28_readonly_checks
if [ "$id_valid" = 'válido' ]; then
  check 'UC28 nome so com espacos 422' '422' \
    "$(patch_status "$BASE/events/$created_id" '{"name":"   "}')"
  rename_http="$(curl --silent --show-error --max-time 10 -o "$response_file" -w '%{http_code}' \
    -X PATCH -H 'Content-Type: application/json' \
    -d '{"name":"  Material 13 - UC28 - nome alterado  ","status":"closed"}' \
    "$BASE/events/$created_id")"
  check 'UC28 alteracao valida 200' '200' "$rename_http"
  if grep -q '"name":"Material 13 - UC28 - nome alterado"' "$response_file" &&
     grep -q '"status":"planning"' "$response_file"; then
    check 'UC28 nome com trim e status inalterado' 'ok' 'ok'
  else
    check 'UC28 nome com trim e status inalterado' 'ok' 'divergente'
  fi
fi

# UC02 tambem vem depois da durabilidade e usa so o evento criado por esta execucao.
printf '\nCASO DE USO - UC02 DEFINIR PLANEJAMENTO\n'
uc02_readonly_checks
if [ "$id_valid" = 'válido' ]; then
  planning_url="$BASE/events/$created_id/planning"
  check 'UC02 campos ausentes 422' '422' "$(put_status "$planning_url" '{"location":"Ginasio UTFPR"}')"
  check 'UC02 planejamento completo 200' '200' "$(put_status "$planning_url" "$UC02_VALID_PLANNING")"
  check 'UC02 evento ja planejado 409' '409' "$(put_status "$planning_url" "$UC02_VALID_PLANNING")"
fi

# UC04: o evento criado esta planned (nao divulgado), entao a transicao e recusada
# e nada e gravado. O script nao divulga eventos no banco de desenvolvimento.
printf '\nCASO DE USO - UC04 INICIAR VENDAS\n'
uc04_readonly_checks
if [ "$id_valid" = 'válido' ]; then
  check 'UC04 evento nao divulgado 409' '409' \
    "$(patch_status "$BASE/events/$created_id/start-sales" "$UC04_VALID_SALES")"
fi

# UC08: o evento criado esta planned (nao em organizacao); a remarcacao e recusada e nada e gravado.
printf '\nCASO DE USO - UC08 REMARCAR EVENTO\n'
uc08_readonly_checks
if [ "$id_valid" = 'válido' ]; then
  check 'UC08 evento fora de organizacao 409' '409' \
    "$(patch_status "$BASE/events/$created_id/reschedule" '{"reason":"weather"}')"
fi

# UC09: o evento criado esta planned; o cancelamento e recusado e nada e gravado.
printf '\nCASO DE USO - UC09 CANCELAR EVENTO\n'
uc09_readonly_checks
if [ "$id_valid" = 'válido' ]; then
  check 'UC09 evento fora de organizacao 409' '409' \
    "$(patch_status "$BASE/events/$created_id/cancel" '{"reason":"budget"}')"
fi

# UC11: o evento criado esta planned e nao pode ser fechado; nada e gravado.
printf '\nCASO DE USO - UC11 FECHAMENTO FINANCEIRO\n'
uc11_readonly_checks
if [ "$id_valid" = 'válido' ]; then
  check 'UC11 evento fora de held 409' '409' \
    "$(post_status "$BASE/events/$created_id/financial-closing" '{"expensesTotal":0}')"
fi

# UC10: o evento criado esta planned e sua data nao foi alcancada; nada e gravado.
printf '\nCASO DE USO - UC10 REGISTRAR REALIZACAO\n'
uc10_readonly_checks
if [ "$id_valid" = 'válido' ]; then
  check 'UC10 evento fora de organizacao 409' '409' \
    "$(patch_status "$BASE/events/$created_id/held" '{}')"
fi

# UC05: o evento criado esta planned e nao aceita ingressos; nada e gravado.
printf '\nCASO DE USO - UC05 REGISTRAR INGRESSO\n'
uc05_readonly_checks
if [ "$id_valid" = 'válido' ]; then
  check 'UC05 evento fora de organizacao 409' '409' \
    "$(post_status "$BASE/events/$created_id/tickets" '{"name":"Ana","email":"ana@example.com"}')"
fi

# UC06: confirmacao usa somente IDs inexistentes; nao altera dados.
printf '\nCASO DE USO - UC06 CONFIRMAR INSCRICAO\n'
uc06_readonly_checks

# UC07: verificacoes de validacao e evento inexistente nao gravam tarefas.
printf '\nCASO DE USO - UC07 ACOMPANHAR TAREFAS\n'
uc07_readonly_checks
if [ "$id_valid" = 'válido' ]; then
  check 'UC07 evento fora de organizacao para criar 409' '409' \
    "$(post_status "$BASE/events/$created_id/tasks" '{"description":"Tarefa de teste"}')"
  check 'UC07 evento fora de organizacao para listar 409' '409' \
    "$(status "$BASE/events/$created_id/tasks")"
  check 'UC07 evento fora de organizacao para concluir 409' '409' \
    "$(patch_status "$BASE/events/$created_id/tasks/00000000-0000-4000-8000-000000000071/done" '{}')"
fi

printf '\nCASO DE USO - LISTAGEM UC26\n'
listing_status="$(curl --silent --show-error --max-time 10 \
  -o "$response_file" -w '%{http_code}' "$BASE/events")"
check 'GET /events' '200' "$listing_status"
listing_values="$(parse_list_response "$response_file")"
listing_parse_status=$?
IFS='|' read -r envelope item_contract extra_property no_items listing_page listing_limit listing_total <<< "$listing_values"
check 'resposta de listagem JSON valida' '0' "$listing_parse_status"
check 'campos do envelope' 'valid' "$envelope"
if [ "$item_contract" = 'valid' ] || [ "$item_contract" = 'empty' ]; then
  item_contract_result='valid-or-empty'
else
  item_contract_result='invalid'
fi
check 'campos exatos dos itens' 'valid-or-empty' "$item_contract_result"
check 'campo extra ausente' 'absent' "$extra_property"
check 'pagina padrao' '1' "$listing_page"
check 'limite padrao' '20' "$listing_limit"
maximum_limit_status="$(status "$BASE/events?limit=100")"
check 'limit maximo 100' '200' "$maximum_limit_status"
invalid_page_status="$(status "$BASE/events?page=0")"
check 'page invalido 400' '400' "$invalid_page_status"
invalid_limit_status="$(status "$BASE/events?limit=101")"
check 'limit invalido 400' '400' "$invalid_limit_status"
filtered_status="$(status "$BASE/events?name=uc26-script-sem-resultado")"
check 'filtro por nome 200' '200' "$filtered_status"
beyond_status="$(curl --silent --show-error --max-time 10 \
  -o "$response_file" -w '%{http_code}' \
  "$BASE/events?page=999999&limit=20")"
check 'pagina alem do fim 200' '200' "$beyond_status"
beyond_values="$(parse_list_response "$response_file")"
beyond_parse_status=$?
IFS='|' read -r beyond_envelope beyond_items beyond_extra beyond_empty beyond_page beyond_limit beyond_total <<< "$beyond_values"
check 'resposta da pagina alem do fim valida' '0' "$beyond_parse_status"
check 'pagina alem do fim sem itens' 'True' "$beyond_empty"
check 'numero da pagina solicitada' '999999' "$beyond_page"

printf '\nResultado: %d ok, %d falha(s)\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
