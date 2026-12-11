#!/usr/bin/env bash
# Kiểm thử API cho các ca nghiệm thu tự động hóa được: TC01–TC03, TC09–TC16, TC18.
#
# Chuẩn bị: `supabase start`, `supabase db reset` và
#           `supabase functions serve --env-file supabase/functions/.env`.
# Chạy:     bash supabase/tests/acceptance/api.sh
#
# Script ghi dữ liệu thử (bản tin mới, video và bài hát từ YouTube/Jamendo, đổi trạng thái).
# Chạy `supabase db reset` sau đó để trở về dữ liệu seed. Token không bao giờ được in ra.
set -uo pipefail

cd "$(dirname "$0")/../../.."
SUPABASE=(npx --yes supabase@3.4.0)
eval "$("${SUPABASE[@]}" status -o env 2>/dev/null | grep -E '^(API_URL|PUBLISHABLE_KEY)=')"
API=${API_URL:?Supabase local chưa chạy}
KEY=${PUBLISHABLE_KEY:?}
DB_CONTAINER=supabase_db_campus-beat
sql() { docker exec -i "$DB_CONTAINER" psql -U postgres -tAq -c "$1"; }

ADMIN_ID=a0000000-0000-4000-8000-000000000001
U1_ID=a0000000-0000-4000-8000-000000000002
U2_ID=a0000000-0000-4000-8000-000000000003
VIDEO_1=11000000-0000-4000-8000-000000000001
VIDEO_2=11000000-0000-4000-8000-000000000002
TRACK_1=12000000-0000-4000-8000-000000000001
TRACK_2=12000000-0000-4000-8000-000000000002
ARTICLE_1=13000000-0000-4000-8000-000000000001
ARTICLE_2=13000000-0000-4000-8000-000000000002

# ---- HTTP ---------------------------------------------------------------------------------
CODE='' BODY='' TOKEN=''
request() { # request METHOD PATH [JSON]
  local auth=() data=() out
  [[ -n $TOKEN ]] && auth=(-H "Authorization: Bearer $TOKEN")
  [[ $# -ge 3 ]] && data=(-d "$3")
  out=$(curl -s -w '\n%{http_code}' -X "$1" "$API$2" -H "apikey: $KEY" "${auth[@]}" \
    -H 'Content-Type: application/json' "${data[@]}")
  CODE=${out##*$'\n'}
  BODY=${out%$'\n'*}
}
rpc() { request POST "/rest/v1/rpc/$1" "${2:-"{}"}"; }
fn_get() { request GET "/functions/v1/$1"; }
fn_post() { request POST "/functions/v1/$1" "$2"; }
upload_cover() { # upload_cover PATH FILE
  local auth=() out
  [[ -n $TOKEN ]] && auth=(-H "Authorization: Bearer $TOKEN")
  out=$(curl -s -w '\n%{http_code}' -X POST "$API/storage/v1/object/covers/$1" -H "apikey: $KEY" \
    "${auth[@]}" -H 'Content-Type: image/jpeg' --data-binary "@$2")
  CODE=${out##*$'\n'}
  BODY=${out%$'\n'*}
}
login() {
  curl -s -X POST "$API/auth/v1/token?grant_type=password" -H "apikey: $KEY" \
    -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"password\":\"CampusBeat123\"}" |
    jq -r '.access_token // empty'
}

declare -A TOKENS
as() { TOKEN=${TOKENS[$1]:-}; }

# ---- Kiểm tra -----------------------------------------------------------------------------
PASS=0 FAIL=0
section() { printf '\n%s\n' "$1"; }
check() { # check "mô tả" lệnh...
  local desc=$1; shift
  if "$@"; then
    PASS=$((PASS + 1)); printf '  ✔ %s\n' "$desc"
  else
    FAIL=$((FAIL + 1)); printf '  ✘ %s\n      HTTP %s %s\n' "$desc" "$CODE" "${BODY:0:240}"
  fi
}
is() { [[ $CODE == "$1" ]]; }
has() { jq -e "$1" >/dev/null 2>&1 <<<"$BODY"; }
is_has() { is "$1" && has "$2"; }
# Storage báo RLS từ chối bằng HTTP 400 và statusCode 403 trong body.
rls_denied() { is 400 && has '.statusCode == "403" and .code == "AccessDenied"'; }
equal() { [[ $1 == "$2" ]]; }
field() { jq -r "$1" <<<"$BODY"; }
updated_at() { as admin; rpc admin_get_item "{\"p_item_id\":\"$1\"}"; field .updated_at; }
set_status() { # set_status ID STATUS
  local version; version=$(updated_at "$1")
  as admin
  rpc admin_set_status "{\"p_item_id\":\"$1\",\"p_status\":\"$2\",\"p_expected_updated_at\":\"$version\"}"
}

TOKENS[admin]=$(login admin@campusbeat.test)
TOKENS[u1]=$(login u1@campusbeat.test)
TOKENS[u2]=$(login u2@campusbeat.test)
for role in admin u1 u2; do
  [[ -n ${TOKENS[$role]} ]] || { echo "Không đăng nhập được $role. Đã chạy supabase db reset chưa?"; exit 1; }
done
echo "Supabase: $API"

# ---- TC01 ---------------------------------------------------------------------------------
section 'TC01 · Trang chủ'
as guest
rpc get_home
check 'A01 trả đúng ba mục mỗi nhóm' is_has 200 '[.videos, .tracks, .articles] | all(length == 3)'
check 'Mỗi nhóm xếp mới nhất trước' has '[.videos, .tracks, .articles] | all(map(.published_at) == (map(.published_at) | sort | reverse))'
check 'Mục đầu mỗi nhóm là mục seed mới nhất' has ".videos[0].id == \"$VIDEO_1\" and .tracks[0].id == \"$TRACK_1\" and .articles[0].id == \"$ARTICLE_1\""

# ---- TC02 ---------------------------------------------------------------------------------
section 'TC02 · Tìm kiếm, lọc và phân trang'
as guest
rpc list_catalog '{"p_kind":"video","p_q":"study"}'
check 'Tìm video theo tiêu đề' is_has 200 ".rows | length == 1 and .[0].id == \"$VIDEO_2\""
rpc list_catalog '{"p_kind":"video","p_q":"ted-ed"}'
check 'Tìm video theo tên kênh' has '.rows | length == 3 and all(.creator == "TED-Ed")'
rpc list_catalog '{"p_kind":"track","p_q":"cricket"}'
check 'Tìm nhạc theo tên bài' has ".rows | length == 1 and .[0].id == \"$TRACK_2\""
rpc list_catalog '{"p_kind":"track","p_q":"vlasov"}'
check 'Tìm nhạc theo nghệ sĩ' has '.rows | length == 2 and all(.creator == "Anton Vlasov")'
rpc list_catalog '{"p_kind":"article","p_q":"hoc bong","p_category":"scholarship"}'
check 'Từ khóa không dấu + chuyên mục' has '.rows | length == 2 and all(.category == "scholarship")'
rpc list_catalog '{"p_kind":"article","p_q":"Học Bổng","p_category":"job"}'
check 'Từ khóa có dấu với chuyên mục khác trả rỗng' has '.rows == []'
rpc list_catalog '{"p_kind":"article","p_q":"zzqxv kh0ng t0n tai"}'
check 'Từ khóa vô nghĩa trả danh sách rỗng' is_has 200 '.rows == [] and .next_cursor == null'
rpc list_catalog '{"p_kind":"article","p_q":""}'
check 'Xóa truy vấn khôi phục danh mục' has '.rows | length == 6'
ids=() cursor=null pages=0
while :; do
  rpc list_catalog "{\"p_kind\":\"article\",\"p_limit\":2,\"p_cursor\":$cursor}"
  mapfile -t -O "${#ids[@]}" ids < <(field '.rows[].id')
  cursor=$(jq -c '.next_cursor' <<<"$BODY"); pages=$((pages + 1))
  [[ $cursor == null || $pages -gt 10 ]] && break
done
check 'Trang nhỏ (2 mục) đi hết 6 bản tin trong 3 trang, không lặp' \
  equal "${#ids[@]} $pages $(printf '%s\n' "${ids[@]}" | sort -u | wc -l)" '6 3 6'
rpc list_catalog '{"p_kind":"article","p_cursor":{"at":"x"}}'
check 'Con trỏ sai bị từ chối (400)' is 400
rpc list_catalog '{"p_kind":"podcast"}'
check 'Loại nội dung sai bị từ chối (400)' is 400

# ---- TC03 ---------------------------------------------------------------------------------
section 'TC03 · Chi tiết bản tin'
as guest
rpc get_item "{\"p_item_id\":\"$ARTICLE_1\"}"
check 'A03 trả toàn văn, chuyên mục, đơn vị và liên kết gốc' \
  is_has 200 '.article.body != "" and .category == "scholarship" and .article.organization != null and (.article.source_url | startswith("https://"))'
check 'Nội dung giữ đủ dấu tiếng Việt và hạn nộp' has '.article.body | contains("Hạn nộp")'
read -r cover_code cover_type < <(curl -s -o /dev/null -w '%{http_code} %{content_type}\n' -H "apikey: $KEY" \
  "$API/functions/v1/article-cover?item_id=$ARTICLE_1")
CODE=$cover_code BODY=$cover_type
check 'A14 trả ảnh bìa cho khách' equal "$cover_code ${cover_type%%/*}" '200 image'

# ---- TC09 / TC11 --------------------------------------------------------------------------
section 'TC09, TC11 · Lưu lặp, bỏ lưu lặp và tách dữ liệu theo tài khoản'
as u1
rpc save_item "{\"p_item_id\":\"$VIDEO_1\"}"
first=$(field .saved_at)
check 'A05 lưu thành công' is_has 200 '.saved == true'
rpc save_item "{\"p_item_id\":\"$VIDEO_1\"}"
check 'Lưu lặp giữ nguyên ngày lưu ban đầu' equal "$(field .saved_at)" "$first"
check 'Chỉ có một dòng lưu sau lưu lặp' equal "$(sql "select count(*) from private.saved_items where user_id = '$U1_ID' and item_id = '$VIDEO_1'")" 1
rpc get_saved_state "{\"p_item_id\":\"$VIDEO_1\"}"
check 'A22 trả trạng thái Đã lưu' has '.saved == true'
rpc list_saved '{"p_kind":"video"}'
check 'Lọc Thư viện theo loại' has '.rows | length == 2 and all(.kind == "video")'
rpc unsave_item "{\"p_item_id\":\"$VIDEO_1\"}"
check 'A06 bỏ lưu' is_has 200 '.saved == false'
rpc unsave_item "{\"p_item_id\":\"$VIDEO_1\"}"
check 'Bỏ lưu lặp vẫn thành công' is_has 200 '.saved == false'
as u2
rpc list_saved
check 'U2 không thấy mục U1 đã lưu' is_has 200 '.rows == []'
rpc get_saved_state "{\"p_item_id\":\"$VIDEO_2\"}"
check 'U2 đọc trạng thái mục U1 đã lưu vẫn là Chưa lưu' has '.saved == false'
as guest
rpc list_saved
check 'Khách gọi Thư viện nhận 401' is 401

# ---- TC10 ---------------------------------------------------------------------------------
section 'TC10 · Mục bị gỡ giữa luồng đăng nhập'
set_status "$TRACK_2" withdrawn
as u2
rpc save_item "{\"p_item_id\":\"$TRACK_2\"}"
check 'A05 với mục đã gỡ trả 404' is 404
check 'Không tạo dòng lưu' equal "$(sql "select count(*) from private.saved_items where item_id = '$TRACK_2'")" 0
set_status "$TRACK_2" published

# ---- TC12 ---------------------------------------------------------------------------------
section 'TC12 · Soạn, đăng và sửa bản tin'
NEW_ARTICLE=$(cat /proc/sys/kernel/random/uuid)
COVER="$ADMIN_ID/$(cat /proc/sys/kernel/random/uuid).jpg"
as admin
article() { # article TITLE CATEGORY COVER
  jq -nc --arg t "$1" --arg c "$2" --arg p "$3" '{title: $t, body: "Nội dung thử nghiệm nghiệm thu.\nHạn nộp: 31/12/2026.",
    organization: "Phòng Công tác Sinh viên", source_url: "https://example.org/thong-bao"}
    + (if $c == "" then {} else {category: $c} end) + (if $p == "" then {} else {cover_path: $p} end)'
}
write_article() { # write_article MODE ID ARTICLE_JSON [EXPECTED]
  local expected=null; [[ $# -ge 4 ]] && expected="\"$4\""
  rpc admin_write_article "{\"p_mode\":\"$1\",\"p_item_id\":\"$2\",\"p_article\":$3,\"p_expected_updated_at\":$expected}"
}
write_article create "$NEW_ARTICLE" "$(article 'Bản tin nghiệm thu' scholarship '')"
check 'Thiếu ảnh bìa bị chặn (400)' is 400
write_article create "$NEW_ARTICLE" "$(article 'Bản tin nghiệm thu' '' "$COVER")"
check 'Thiếu chuyên mục bị chặn (400)' is 400
write_article create "$NEW_ARTICLE" "$(article 'Bản tin nghiệm thu' scholarship "$COVER")"
check 'Ảnh bìa chưa tải lên bị chặn (400)' is 400
upload_cover "$COVER" "supabase/covers/$ADMIN_ID/$ARTICLE_2.jpg"
check 'A21 admin tải ảnh vào thư mục của mình' is 200
write_article create "$NEW_ARTICLE" "$(article 'Bản tin nghiệm thu' scholarship "$COVER")"
check 'A16 đăng bản tin hợp lệ' is_has 200 ".id == \"$NEW_ARTICLE\" and .status == \"published\""
published=$(field .published_at); version=$(field .updated_at)
write_article create "$NEW_ARTICLE" "$(article 'Bản tin nghiệm thu' scholarship "$COVER")"
check 'Gửi lại lệnh tạo giống hệt trả bản đã ghi, không tạo bản thứ hai' \
  equal "$CODE $(field .updated_at) $(sql "select count(*) from private.items where id = '$NEW_ARTICLE'")" "200 $version 1"
write_article edit "$NEW_ARTICLE" "$(article 'Bản tin nghiệm thu (đã sửa)' job "$COVER")" "$version"
check 'Sửa giữ nguyên ID và thời điểm công bố, đổi thời điểm cập nhật' \
  is_has 200 ".id == \"$NEW_ARTICLE\" and .published_at == \"$published\" and .updated_at != \"$version\""
as guest
rpc get_item "{\"p_item_id\":\"$NEW_ARTICLE\"}"
check 'Khách đọc được bản đã sửa' is_has 200 '.title == "Bản tin nghiệm thu (đã sửa)" and .category == "job"'

# ---- TC18 ---------------------------------------------------------------------------------
section 'TC18 · Hai phiên admin sửa cùng bản tin'
as admin
stale=$(updated_at "$NEW_ARTICLE")
write_article edit "$NEW_ARTICLE" "$(article 'Phiên thứ nhất' job "$COVER")" "$stale"
check 'Phiên thứ nhất ghi thành công' is 200
write_article edit "$NEW_ARTICLE" "$(article 'Phiên thứ hai (bản cũ)' event "$COVER")" "$stale"
check 'Phiên thứ hai gửi bản cũ nhận 409' is 409
rpc admin_get_item "{\"p_item_id\":\"$NEW_ARTICLE\"}"
check 'Đọc lại thấy phiên bản đã cam kết, không bị ghi đè' has '.title == "Phiên thứ nhất" and .category == "job"'
version=$(field .updated_at)
rpc admin_set_status "{\"p_item_id\":\"$NEW_ARTICLE\",\"p_status\":\"withdrawn\",\"p_expected_updated_at\":\"$stale\"}"
check 'Gỡ bài với phiên bản cũ cũng nhận 409' is 409

# ---- TC13 ---------------------------------------------------------------------------------
section 'TC13 · Gỡ và phục hồi mục đã lưu'
saved=("$VIDEO_2" "$TRACK_1" "$ARTICLE_1")
for id in "${saved[@]}"; do set_status "$id" withdrawn; done
as guest
rpc list_catalog '{"p_kind":"video"}'
check 'Danh mục công khai mất mục đã gỡ' has "[.rows[].id] | index(\"$VIDEO_2\") == null"
rpc get_item "{\"p_item_id\":\"$VIDEO_2\"}"
check 'A03 với mục đã gỡ trả 404' is 404
fn_get "article-cover?item_id=$ARTICLE_1"
check 'A14 với bản tin đã gỡ trả 404' is 404
fn_get "track-stream?item_id=$TRACK_1"
check 'A13 với bài đã gỡ trả 404' is 404
as u1
rpc list_saved
check 'Thư viện giữ ba dòng, chỉ còn trạng thái gỡ, không lộ nội dung' \
  has '.rows | length == 3 and all(.status == "withdrawn" and .item == null)'
rpc unsave_item "{\"p_item_id\":\"$TRACK_1\"}"
check 'Bỏ lưu mục đã gỡ' is 200
for id in "${saved[@]}"; do set_status "$id" published; done
as guest
rpc get_item "{\"p_item_id\":\"$VIDEO_2\"}"
check 'Phục hồi giữ nguyên ID' is_has 200 ".id == \"$VIDEO_2\""
as u1
rpc list_saved
check 'Dòng còn lưu hiển thị lại, dòng đã bỏ lưu không quay lại' \
  has ".rows | length == 2 and all(.status == \"published\" and .item != null) and ([.[].item_id] | index(\"$TRACK_1\") == null)"

# ---- TC15 ---------------------------------------------------------------------------------
section 'TC15 · Quyền đọc và ghi'
denied() { # denied ROLE EXPECTED_CODE
  as "$1"
  rpc admin_list_items;                                                             local a=$CODE
  write_article create "$(cat /proc/sys/kernel/random/uuid)" "$(article x other "$COVER")"; local b=$CODE
  rpc admin_set_status "{\"p_item_id\":\"$VIDEO_1\",\"p_status\":\"withdrawn\",\"p_expected_updated_at\":\"2026-01-01T00:00:00Z\"}"; local c=$CODE
  fn_post admin-add-media '{"url":"https://youtu.be/jNQXAC9IVRw"}';                local d=$CODE
  fn_post admin-preview-media '{"url":"https://youtu.be/jNQXAC9IVRw"}';            local e=$CODE
  rpc admin_get_item "{\"p_item_id\":\"$VIDEO_1\"}";                                local f=$CODE
  CODE="$a $b $c $d $e $f" BODY=''
  [[ $CODE == "$2 $2 $2 $2 $2 $2" ]]
}
check 'Khách gọi A15/A16/A17/A19/A20/A24 đều nhận 401' denied guest 401
check 'U1 gọi A15/A16/A17/A19/A20/A24 đều nhận 403' denied u1 403
as u1
upload_cover "$U1_ID/thu.jpg" "supabase/covers/$ADMIN_ID/$ARTICLE_2.jpg"
check 'U1 không tải được ảnh bìa (A21)' rls_denied
as admin
upload_cover "$U1_ID/thu.jpg" "supabase/covers/$ADMIN_ID/$ARTICLE_2.jpg"
check 'Admin không tải được vào thư mục của tài khoản khác' rls_denied
as u1
request GET '/rest/v1/saved_items?select=*' && CODE_PUBLIC=$CODE
request GET '/rest/v1/items?select=*'
check 'Bảng không lộ qua schema public' equal "$CODE_PUBLIC $CODE" '404 404'
TOKEN=${TOKENS[u1]}
out=$(curl -s -w '\n%{http_code}' -H "apikey: $KEY" -H "Authorization: Bearer $TOKEN" -H 'Accept-Profile: private' \
  "$API/rest/v1/saved_items?select=*"); CODE=${out##*$'\n'} BODY=${out%$'\n'*}
check 'Schema private không truy cập trực tiếp được' is 406
rpc list_saved "{\"p_user_id\":\"$U2_ID\"}"
check 'Không truyền được ID chủ Thư viện khác' is 404
rpc list_saved
check 'U1 chỉ thấy mục của mình' equal "$(field '[.rows[].item_id] | sort | join(",")')" \
  "$(sql "select string_agg(item_id::text, ',' order by item_id::text) from private.saved_items where user_id = '$U1_ID'")"
sql "delete from private.admins where user_id = '$ADMIN_ID'"
as admin
rpc admin_list_items
check 'Thu hồi quyền: phiên admin cũ nhận 403 ngay' is 403
rpc get_account_role
check 'A12 với phiên cũ trả vai trò user' has '.role == "user"'
sql "insert into private.admins (user_id) values ('$ADMIN_ID')"
rpc admin_list_items
check 'Cấp lại quyền: phiên cũ dùng lại được' is 200

# ---- TC14 ---------------------------------------------------------------------------------
section 'TC14 · Thêm liên kết YouTube và Jamendo (gọi nguồn thật)'
as admin
fn_post admin-preview-media '{"url":"https://youtu.be/jNQXAC9IVRw"}'
check 'A19 xem trước YouTube có tên và kênh' is_has 200 '.kind == "video" and .title != "" and .creator != ""'
fn_post admin-preview-media '{"url":"https://www.jamendo.com/track/2069449/cosmic-inspiration"}'
check 'A19 xem trước Jamendo có tên, nghệ sĩ, thời lượng' is_has 200 '.kind == "track" and .title != "" and .creator != "" and .media.duration_s > 0'
fn_post admin-preview-media '{"url":"https://example.com/watch?v=jNQXAC9IVRw"}'
check 'URL ngoài YouTube/Jamendo nhận 400' is_has 400 '.error.code == "invalid_input"'
fn_post admin-preview-media '{"url":"http://youtu.be/jNQXAC9IVRw"}'
check 'URL không phải https nhận 400' is 400
fn_post admin-preview-media '{"url":"https://youtu.be/AAAAAAAAAAA"}'
check 'Video không tồn tại nhận 422 source_unavailable' is_has 422 '.error.code == "source_unavailable"'
fn_post admin-preview-media '{"url":"https://www.jamendo.com/track/999999999"}'
check 'Bài Jamendo không tồn tại nhận 422 source_unavailable' is_has 422 '.error.code == "source_unavailable"'
fn_post admin-add-media '{"url":"https://youtu.be/jNQXAC9IVRw"}'
check 'A20 thêm video' is_has 201 '.kind == "video" and .status == "published"'
video_id=$(field .id)
fn_post admin-add-media '{"url":"https://www.jamendo.com/track/2069449"}'
check 'A20 thêm bài hát' is_has 201 '.kind == "track" and .media.license_url != null'
fn_post admin-add-media '{"url":"https://www.youtube.com/watch?v=jNQXAC9IVRw&t=5"}'
check 'URL khác dạng cùng ID báo trùng (409) kèm mục hiện có' is_has 409 ".error.code == \"duplicate_media\""
fn_post admin-preview-media '{"url":"https://m.youtube.com/shorts/jNQXAC9IVRw"}'
check 'Xem trước URL trùng cũng báo trùng' is 409
fn_post admin-add-media '{"url":"https://www.jamendo.com/track/2069449"}'
check 'Lặp lệnh thêm bài hát báo trùng' is 409
check 'Mỗi ID nguồn chỉ có một mục' equal \
  "$(sql "select count(*) from private.media where external_id in ('jNQXAC9IVRw', '2069449')")" 2
as guest
rpc list_catalog '{"p_kind":"video"}'
check 'Video mới xuất hiện đầu danh mục công khai' has ".rows[0].id == \"$video_id\""

# ---- TC16 ---------------------------------------------------------------------------------
section 'TC16 · Nguồn nhạc mất stream'
LOST=12000000-0000-4000-8000-0000000000ff
sql "insert into private.items (id, kind, title) values ('$LOST', 'track', 'Bài mất nguồn');
     insert into private.media (item_id, provider, external_id, creator, source_url, duration_s, license_url)
     values ('$LOST', 'jamendo', '999999999', 'Không rõ', 'https://www.jamendo.com/track/999999999', 60,
             'https://creativecommons.org/licenses/by/4.0/')" >/dev/null
as guest
fn_get "track-stream?item_id=$TRACK_1"
check 'A13 trả URL stream cho bài còn nguồn' is_has 200 '.audio_url | startswith("https://")'
fn_get "track-stream?item_id=$LOST"
check 'A13 báo 422 source_unavailable khi nguồn mất stream' is_has 422 '.error.code == "source_unavailable"'
rpc list_catalog '{"p_kind":"track"}'
check 'Mục mất nguồn vẫn nằm trong danh mục' has "[.rows[].id] | index(\"$LOST\") != null"
sql "delete from private.items where id = '$LOST'" >/dev/null

printf '\nKết quả: %d đạt, %d không đạt\n' "$PASS" "$FAIL"
[[ $FAIL -eq 0 ]]
