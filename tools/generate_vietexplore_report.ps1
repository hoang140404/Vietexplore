$ErrorActionPreference = "Stop"

$outputPath = Join-Path (Get-Location) "Bao_Cao_Do_An_CNPM_VietExplore_HoanThien.docx"
$tempRoot = Join-Path (Get-Location) "tmp_report_docx"

if (Test-Path -LiteralPath $tempRoot) {
  Remove-Item -LiteralPath $tempRoot -Recurse -Force
}

New-Item -ItemType Directory -Path $tempRoot | Out-Null
New-Item -ItemType Directory -Path (Join-Path $tempRoot "_rels") | Out-Null
New-Item -ItemType Directory -Path (Join-Path $tempRoot "word") | Out-Null
New-Item -ItemType Directory -Path (Join-Path $tempRoot "word/_rels") | Out-Null

function Escape-XmlText {
  param([string]$Text)
  if ($null -eq $Text) { return "" }
  return [System.Security.SecurityElement]::Escape($Text)
}

function New-Run {
  param(
    [string]$Text,
    [bool]$Bold = $false,
    [string]$Color = "000000",
    [int]$Size = 26
  )
  $escaped = Escape-XmlText $Text
  $boldXml = if ($Bold) { "<w:b/>" } else { "" }
  return "<w:r><w:rPr><w:rFonts w:ascii=""Times New Roman"" w:hAnsi=""Times New Roman"" w:eastAsia=""Times New Roman""/><w:color w:val=""$Color""/><w:sz w:val=""$Size""/>$boldXml</w:rPr><w:t xml:space=""preserve"">$escaped</w:t></w:r>"
}

function New-Paragraph {
  param(
    [string]$Text,
    [string]$Style = "Normal",
    [string]$Align = "both",
    [int]$Size = 26,
    [bool]$Bold = $false,
    [int]$Before = 80,
    [int]$After = 80
  )
  $styleXml = if ($Style) { "<w:pStyle w:val=""$Style""/>" } else { "" }
  $run = New-Run -Text $Text -Bold $Bold -Size $Size
  return "<w:p><w:pPr>$styleXml<w:spacing w:before=""$Before"" w:after=""$After""/><w:jc w:val=""$Align""/></w:pPr>$run</w:p>"
}

function New-Heading1 { param([string]$Text) return New-Paragraph -Text $Text -Style "Heading1" -Align "left" -Size 32 -Bold $true -Before 240 -After 120 }
function New-Heading2 { param([string]$Text) return New-Paragraph -Text $Text -Style "Heading2" -Align "left" -Size 30 -Bold $true -Before 180 -After 100 }
function New-Heading3 { param([string]$Text) return New-Paragraph -Text $Text -Style "Heading3" -Align "left" -Size 28 -Bold $true -Before 140 -After 80 }
function New-Bullet { param([string]$Text) return New-Paragraph -Text ("• " + $Text) -Style "Normal" -Align "both" -Size 26 -Before 40 -After 40 }
function New-Placeholder { param([string]$Text) return New-Paragraph -Text ("[Chèn " + $Text + " tại đây]") -Style "Placeholder" -Align "center" -Size 26 -Bold $true -Before 180 -After 180 }
function New-PageBreak { return "<w:p><w:r><w:br w:type=""page""/></w:r></w:p>" }

function New-Table {
  param(
    [array]$Rows
  )
  $xml = "<w:tbl><w:tblPr><w:tblW w:w=""0"" w:type=""auto""/><w:tblBorders><w:top w:val=""single"" w:sz=""6"" w:space=""0"" w:color=""999999""/><w:left w:val=""single"" w:sz=""6"" w:space=""0"" w:color=""999999""/><w:bottom w:val=""single"" w:sz=""6"" w:space=""0"" w:color=""999999""/><w:right w:val=""single"" w:sz=""6"" w:space=""0"" w:color=""999999""/><w:insideH w:val=""single"" w:sz=""6"" w:space=""0"" w:color=""CCCCCC""/><w:insideV w:val=""single"" w:sz=""6"" w:space=""0"" w:color=""CCCCCC""/></w:tblBorders></w:tblPr>"
  for ($i = 0; $i -lt $Rows.Count; $i++) {
    $row = $Rows[$i]
    $xml += "<w:tr>"
    foreach ($cell in $row) {
      $shade = if ($i -eq 0) { "<w:shd w:fill=""FCE4F1""/>" } else { "" }
      $bold = if ($i -eq 0) { $true } else { $false }
      $xml += "<w:tc><w:tcPr><w:tcW w:w=""2400"" w:type=""dxa""/>$shade</w:tcPr>"
      $xml += (New-Paragraph -Text ([string]$cell) -Style "Normal" -Align "left" -Size 24 -Bold $bold -Before 40 -After 40)
      $xml += "</w:tc>"
    }
    $xml += "</w:tr>"
  }
  $xml += "</w:tbl>"
  return $xml
}

$body = New-Object System.Collections.Generic.List[string]

$body.Add((New-Paragraph "BỘ GIÁO DỤC VÀ ĐÀO TẠO" "Normal" "center" 28 $true 60 60))
$body.Add((New-Paragraph "TRƯỜNG ĐẠI HỌC MỎ - ĐỊA CHẤT" "Normal" "center" 28 $true 60 60))
$body.Add((New-Paragraph "BÁO CÁO ĐỒ ÁN" "Title" "center" 40 $true 400 120))
$body.Add((New-Paragraph "CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM" "Normal" "center" 30 $true 60 220))
$body.Add((New-Paragraph "Đề tài: XÂY DỰNG WEBSITE DU LỊCH VIETEXPLORE" "Normal" "center" 32 $true 280 280))
$body.Add((New-Paragraph "Giảng viên hướng dẫn: ThS. Đặng Hữu Nghị" "Normal" "center" 28 $false 60 60))
$body.Add((New-Paragraph "Nhóm sinh viên thực hiện:" "Normal" "center" 28 $true 120 60))
$body.Add((New-Paragraph "Nguyễn Vũ Hoàng - 2221050329" "Normal" "center" 28 $false 60 60))
$body.Add((New-Paragraph "Vũ Thành Nam - 2221050575" "Normal" "center" 28 $false 60 60))
$body.Add((New-Paragraph "HÀ NỘI, 2026" "Normal" "center" 28 $true 520 60))
$body.Add((New-PageBreak))

$body.Add((New-Heading1 "MỤC LỤC"))
$body.Add((New-Paragraph "Bạn cập nhật mục lục tự động trong Microsoft Word bằng cách chọn References > Table of Contents hoặc nhấn chuột phải vào mục lục và chọn Update Field sau khi chèn đầy đủ hình ảnh." "Normal" "both" 26 $false 80 80))
$body.Add((New-Placeholder "mục lục tự động"))
$body.Add((New-Heading1 "DANH MỤC CÁC HÌNH VẼ"))
$body.Add((New-Paragraph "Hình 2.1 Sơ đồ Use Case tổng quát hệ thống VietExplore" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Hình 2.2 Sơ đồ cơ sở dữ liệu/ERD hệ thống" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Hình 3.1 Giao diện trang chủ VietExplore" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Hình 3.2 Giao diện đăng nhập, đăng ký" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Hình 3.3 Giao diện danh sách tour" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Hình 3.4 Giao diện giỏ hàng và thanh toán" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Hình 3.5 Giao diện trang quản trị Admin" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Hình 3.6 Giao diện quản lý đơn hàng và duyệt đánh giá" "Normal" "left" 26 $false 40 40))
$body.Add((New-Heading1 "DANH MỤC CÁC BẢNG BIỂU"))
$body.Add((New-Paragraph "Bảng 1.1 Công nghệ sử dụng trong hệ thống" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Bảng 2.1 Yêu cầu chức năng của hệ thống" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Bảng 2.2 Danh sách bảng dữ liệu chính" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Bảng 3.1 Danh sách API chính" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "Bảng 4.1 Kịch bản kiểm thử chức năng" "Normal" "left" 26 $false 40 40))
$body.Add((New-Heading1 "DANH MỤC CÁC TỪ VIẾT TẮT"))
$body.Add((New-Table @(
  @("STT", "Từ viết tắt", "Ý nghĩa"),
  @("1", "API", "Application Programming Interface - giao diện lập trình ứng dụng"),
  @("2", "CSDL", "Cơ sở dữ liệu"),
  @("3", "DB", "Database"),
  @("4", "JWT", "JSON Web Token"),
  @("5", "CRUD", "Create, Read, Update, Delete"),
  @("6", "UI", "User Interface - giao diện người dùng"),
  @("7", "UX", "User Experience - trải nghiệm người dùng"),
  @("8", "REST", "Representational State Transfer")
)))
$body.Add((New-PageBreak))

$body.Add((New-Heading1 "TÓM TẮT NỘI DUNG ĐỒ ÁN"))
$body.Add((New-Paragraph "Đồ án 'Xây dựng website du lịch VietExplore' tập trung thiết kế và triển khai một hệ thống website hỗ trợ người dùng tìm kiếm, xem thông tin và đặt các dịch vụ du lịch trực tuyến. Hệ thống gồm hai phần chính: giao diện người dùng được xây dựng bằng ReactJS và hệ thống backend được xây dựng bằng Node.js, Express.js kết nối cơ sở dữ liệu MySQL. Website cung cấp các chức năng như đăng ký, đăng nhập, quản lý tài khoản, xem danh sách tour, khách sạn, thuê xe, shop du lịch, tin tức, tìm kiếm tổng hợp, thêm dịch vụ vào giỏ hàng, thanh toán, quản lý đơn hàng, gửi góp ý, gửi đánh giá và chat hỗ trợ. Phía quản trị viên có các chức năng quản lý người dùng, quản lý tour, khách sạn, thuê xe, sản phẩm, tin tức, đơn hàng, duyệt đánh giá, xem góp ý và theo dõi dashboard thống kê. Hệ thống sử dụng JWT để xác thực, bcryptjs để mã hóa mật khẩu, mysql2/promise để thao tác dữ liệu và CORS để kết nối frontend với backend. Kết quả đồ án là một website du lịch có đầy đủ luồng người dùng và luồng quản trị cơ bản, có khả năng mở rộng thêm thanh toán trực tuyến, quản lý voucher, phân quyền chi tiết và gửi email tự động trong tương lai." "Normal" "both" 26 $false 80 80))

$body.Add((New-Heading1 "LỜI CẢM ƠN"))
$body.Add((New-Paragraph "Nhóm sinh viên xin gửi lời cảm ơn chân thành tới thầy ThS. Đặng Hữu Nghị đã hướng dẫn, góp ý và định hướng trong quá trình thực hiện đồ án. Nhóm cũng xin cảm ơn các thầy cô trong Bộ môn Công nghệ phần mềm đã cung cấp nền tảng kiến thức về phân tích thiết kế hệ thống, lập trình web, cơ sở dữ liệu và quy trình phát triển phần mềm. Trong quá trình thực hiện, nhóm đã vận dụng kiến thức đã học để xây dựng một website du lịch có tính ứng dụng thực tế. Do thời gian và kinh nghiệm còn hạn chế, báo cáo và sản phẩm không tránh khỏi thiếu sót. Nhóm mong nhận được ý kiến đóng góp từ thầy cô để tiếp tục hoàn thiện hệ thống tốt hơn." "Normal" "both" 26 $false 80 80))

$body.Add((New-Heading1 "MỞ ĐẦU"))
$body.Add((New-Heading2 "1. Tổng quan và lý do nghiên cứu"))
$body.Add((New-Paragraph "Du lịch là một lĩnh vực có nhu cầu tra cứu thông tin, so sánh giá và đặt dịch vụ rất lớn. Người dùng thường cần xem tour, khách sạn, phương tiện di chuyển, sản phẩm du lịch và tin tức kinh nghiệm trước khi ra quyết định. Nếu các thông tin này nằm rải rác ở nhiều nguồn khác nhau, quá trình lựa chọn dịch vụ sẽ mất thời gian và khó kiểm soát. Vì vậy, việc xây dựng một website du lịch tập trung, có khả năng hiển thị dịch vụ, hỗ trợ đặt hàng và quản trị dữ liệu là cần thiết." "Normal" "both" 26 $false 80 80))
$body.Add((New-Paragraph "Đề tài VietExplore được thực hiện nhằm mô phỏng một website du lịch hoàn chỉnh. Website không chỉ phục vụ khách hàng xem thông tin và đặt dịch vụ, mà còn có trang quản trị để admin cập nhật dữ liệu, xử lý đơn hàng, duyệt đánh giá và theo dõi tình hình hoạt động của hệ thống." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "2. Mục tiêu nghiên cứu"))
$body.Add((New-Bullet "Xây dựng frontend bằng ReactJS với giao diện trang chủ, tour, khách sạn, thuê xe, shop du lịch, tin tức, giỏ hàng, thanh toán, tài khoản và chat hỗ trợ."))
$body.Add((New-Bullet "Xây dựng backend bằng Node.js, Express.js, MySQL, cung cấp REST API cho frontend."))
$body.Add((New-Bullet "Thiết kế cơ sở dữ liệu MySQL đáp ứng các nghiệp vụ người dùng, dịch vụ du lịch, giỏ hàng, đơn hàng, đánh giá, góp ý và chat."))
$body.Add((New-Bullet "Tích hợp đăng ký, đăng nhập, JWT, phân quyền user/admin."))
$body.Add((New-Bullet "Xây dựng trang admin để quản lý dữ liệu, CRUD nội dung, xử lý đơn hàng, kiểm duyệt đánh giá và thống kê."))
$body.Add((New-Heading2 "3. Đối tượng và phạm vi nghiên cứu"))
$body.Add((New-Paragraph "Đối tượng nghiên cứu của đề tài là quy trình xây dựng website du lịch có kết nối cơ sở dữ liệu và có chức năng quản trị. Phạm vi triển khai tập trung vào các chức năng cốt lõi: xem dịch vụ, tìm kiếm, giỏ hàng, thanh toán, quản lý đơn hàng, quản trị nội dung và phân quyền. Hệ thống chạy trong môi trường local với MySQL thông qua XAMPP và backend chạy tại http://localhost:5000." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "4. Phương pháp nghiên cứu"))
$body.Add((New-Bullet "Khảo sát nghiệp vụ cơ bản của một website du lịch: xem dịch vụ, đặt dịch vụ, quản lý đơn hàng và quản trị nội dung."))
$body.Add((New-Bullet "Phân tích yêu cầu chức năng và phi chức năng của hệ thống."))
$body.Add((New-Bullet "Thiết kế cơ sở dữ liệu quan hệ bằng MySQL."))
$body.Add((New-Bullet "Triển khai frontend theo mô hình component của ReactJS."))
$body.Add((New-Bullet "Triển khai backend REST API bằng Express.js và kiểm thử API bằng trình duyệt/Postman/Thunder Client."))
$body.Add((New-Heading2 "5. Cấu trúc báo cáo"))
$body.Add((New-Paragraph "Báo cáo gồm các phần chính: Chương 1 trình bày cơ sở lý thuyết và công nghệ sử dụng; Chương 2 phân tích và thiết kế hệ thống; Chương 3 mô tả cài đặt và các chức năng đã xây dựng; Chương 4 trình bày kiểm thử; cuối cùng là kết luận và hướng phát triển." "Normal" "both" 26 $false 80 80))
$body.Add((New-PageBreak))

$body.Add((New-Heading1 "CHƯƠNG 1. CƠ SỞ LÝ THUYẾT"))
$body.Add((New-Heading2 "1.1. Tổng quan về website du lịch"))
$body.Add((New-Paragraph "Website du lịch là hệ thống thông tin hỗ trợ người dùng tìm hiểu, so sánh và đặt các dịch vụ liên quan đến du lịch. Một website du lịch thường bao gồm các nhóm chức năng: giới thiệu tour, khách sạn, phương tiện, sản phẩm du lịch, tin tức, tìm kiếm, giỏ hàng, đặt hàng và chăm sóc khách hàng. Đối với phía quản trị, hệ thống cần có khả năng cập nhật nội dung, quản lý đơn hàng, theo dõi phản hồi của khách hàng và thống kê hoạt động." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "1.2. Kiến trúc client-server"))
$body.Add((New-Paragraph "Hệ thống VietExplore được xây dựng theo mô hình client-server. Frontend ReactJS đóng vai trò client, gửi yêu cầu HTTP đến backend ExpressJS. Backend xử lý nghiệp vụ, truy vấn MySQL và trả về dữ liệu dạng JSON. Cách tổ chức này giúp tách biệt giao diện người dùng với phần xử lý dữ liệu, thuận lợi cho việc bảo trì và mở rộng." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "1.3. Công nghệ sử dụng"))
$body.Add((New-Table @(
  @("Công nghệ", "Vai trò trong hệ thống"),
  @("ReactJS", "Xây dựng giao diện người dùng dạng component, điều hướng giữa các trang và tương tác với API."),
  @("Vite", "Công cụ phát triển frontend, hỗ trợ chạy dev server nhanh tại cổng 5173."),
  @("Node.js", "Môi trường chạy JavaScript phía server."),
  @("Express.js", "Framework xây dựng REST API cho backend."),
  @("MySQL", "Hệ quản trị cơ sở dữ liệu quan hệ lưu thông tin người dùng, dịch vụ, đơn hàng và nội dung."),
  @("XAMPP", "Môi trường chạy MySQL local trong quá trình phát triển."),
  @("mysql2/promise", "Thư viện kết nối MySQL bằng promise/async-await."),
  @("jsonwebtoken", "Tạo và xác thực JWT cho đăng nhập."),
  @("bcryptjs", "Mã hóa mật khẩu người dùng trước khi lưu vào cơ sở dữ liệu."),
  @("cors", "Cho phép frontend tại localhost:5173 gọi API backend tại localhost:5000."),
  @("dotenv", "Quản lý biến môi trường như DB_HOST, DB_USER, JWT_SECRET.")
)))
$body.Add((New-Heading2 "1.4. REST API và JSON"))
$body.Add((New-Paragraph "REST API là cách tổ chức API dựa trên tài nguyên và phương thức HTTP. Trong hệ thống VietExplore, các tài nguyên chính gồm users, tours, hotels, vehicles, products, news, cart_items, orders, feedbacks và chats. Dữ liệu giữa frontend và backend được trao đổi bằng định dạng JSON. Các phản hồi thành công thống nhất theo cấu trúc success, message và data; phản hồi lỗi có success bằng false và message mô tả lỗi." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "1.5. Xác thực và phân quyền"))
$body.Add((New-Paragraph "Hệ thống sử dụng JWT để xác thực người dùng sau khi đăng nhập. Khi đăng nhập thành công, backend trả về token chứa id, email và role của người dùng. Frontend lưu token vào localStorage và gửi token trong header Authorization khi gọi các API cần đăng nhập như giỏ hàng, thanh toán, hồ sơ cá nhân hoặc các API quản trị. Phân quyền được thực hiện dựa trên role user/admin." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "1.6. Bảo mật mật khẩu"))
$body.Add((New-Paragraph "Mật khẩu người dùng không được lưu dưới dạng văn bản gốc. Backend dùng bcryptjs để băm mật khẩu trước khi lưu vào bảng users. Khi đăng nhập, mật khẩu người dùng nhập vào được so sánh với giá trị đã băm trong cơ sở dữ liệu. Cách làm này giúp hạn chế rủi ro lộ mật khẩu nếu dữ liệu bị truy cập trái phép." "Normal" "both" 26 $false 80 80))
$body.Add((New-PageBreak))

$body.Add((New-Heading1 "CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG"))
$body.Add((New-Heading2 "2.1. Khảo sát và mô tả bài toán"))
$body.Add((New-Paragraph "VietExplore là website du lịch phục vụ hai nhóm người dùng chính: khách hàng và quản trị viên. Khách hàng có thể xem thông tin dịch vụ, tìm kiếm, thêm vào giỏ hàng, thanh toán, theo dõi đơn hàng và gửi đánh giá. Quản trị viên có nhiệm vụ cập nhật dữ liệu dịch vụ, xử lý đơn hàng, kiểm duyệt đánh giá, xem góp ý và quản lý người dùng. Hệ thống cần đảm bảo dữ liệu được đồng bộ giữa trang khách hàng và trang quản trị." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "2.2. Tác nhân của hệ thống"))
$body.Add((New-Bullet "Khách vãng lai: người chưa đăng nhập, có thể xem trang chủ, tìm kiếm, xem danh sách dịch vụ, xem tin tức, đăng ký và đăng nhập."))
$body.Add((New-Bullet "Người dùng: người đã đăng nhập, có thể quản lý tài khoản, thêm dịch vụ vào giỏ hàng, thanh toán, xem đơn hàng, gửi đánh giá, góp ý và chat với admin."))
$body.Add((New-Bullet "Admin: người quản trị hệ thống, có quyền quản lý dữ liệu, quản lý đơn hàng, duyệt đánh giá, xem góp ý, chat với người dùng và theo dõi dashboard."))
$body.Add((New-Heading2 "2.3. Yêu cầu chức năng"))
$body.Add((New-Table @(
  @("Nhóm chức năng", "Mô tả"),
  @("Tài khoản", "Đăng ký, đăng nhập, đăng xuất, xem hồ sơ, cập nhật hồ sơ, đổi mật khẩu, lưu JWT."),
  @("Tour du lịch", "Xem danh sách tour, tour nổi bật, tour khuyến mãi, lọc theo khu vực/loại/giá/từ khóa, xem chi tiết, thêm vào giỏ."),
  @("Khách sạn", "Xem danh sách khách sạn, lọc theo thành phố/số sao/giá/từ khóa, xem chi tiết, thêm vào giỏ."),
  @("Thuê xe", "Xem danh sách xe, lọc theo số chỗ/loại xe/giá, tính giá theo số ngày, thêm vào giỏ."),
  @("Shop du lịch", "Xem sản phẩm, lọc theo danh mục/giá/từ khóa, xem chi tiết, kiểm tra tồn kho, thêm vào giỏ."),
  @("Tin tức", "Xem danh sách bài viết, lọc theo danh mục, tìm kiếm bài viết, xem chi tiết và bài viết liên quan."),
  @("Giỏ hàng", "Hỗ trợ nhiều loại item: tour, hotel, vehicle, product; cập nhật số lượng, xóa item, xóa toàn bộ, tính tổng tiền."),
  @("Thanh toán", "Nhập thông tin khách hàng, chọn tiền mặt hoặc chuyển khoản QR, tạo đơn hàng và lưu chi tiết từng item."),
  @("Đánh giá", "Người dùng đăng nhập mới được gửi đánh giá; admin duyệt thì đánh giá mới hiển thị trên homepage."),
  @("Góp ý", "Người dùng gửi góp ý; admin xem danh sách góp ý."),
  @("Chat", "Người dùng chat với admin; hệ thống có phản hồi tự động ban đầu."),
  @("Admin", "Dashboard, CRUD tour/khách sạn/thuê xe/shop/tin tức, quản lý user, đơn hàng, feedback và chat.")
)))
$body.Add((New-Heading2 "2.4. Yêu cầu phi chức năng"))
$body.Add((New-Bullet "Giao diện dễ sử dụng, giữ phong cách nhận diện màu hồng-cam của VietExplore."))
$body.Add((New-Bullet "API trả dữ liệu JSON thống nhất, dễ tích hợp với frontend."))
$body.Add((New-Bullet "Sử dụng prepared statement để hạn chế SQL injection."))
$body.Add((New-Bullet "Các API quan trọng có try/catch và trả mã lỗi phù hợp."))
$body.Add((New-Bullet "Dữ liệu tiếng Việt dùng UTF-8/utf8mb4 để tránh lỗi font."))
$body.Add((New-Bullet "Hệ thống có phân quyền admin/user và bảo vệ các API cần đăng nhập bằng JWT."))
$body.Add((New-Heading2 "2.5. Sơ đồ Use Case"))
$body.Add((New-Placeholder "Hình 2.1: Sơ đồ Use Case tổng quát hệ thống VietExplore"))
$body.Add((New-Paragraph "Sơ đồ Use Case của hệ thống gồm ba tác nhân chính: Khách vãng lai, Người dùng và Admin. Khách vãng lai có thể xem thông tin và đăng ký/đăng nhập. Người dùng có thể thực hiện các nghiệp vụ đặt dịch vụ, quản lý giỏ hàng, thanh toán, gửi đánh giá, góp ý và chat. Admin quản lý dữ liệu hệ thống, kiểm duyệt đánh giá, xử lý đơn hàng và thống kê." "Normal" "both" 26 $false 80 80))
$body.Add((New-Paragraph "Các quan hệ include được sử dụng cho những chức năng bắt buộc như thanh toán phải đăng nhập, thanh toán phải xem giỏ hàng, nhập thông tin khách hàng, chọn phương thức thanh toán và tạo đơn hàng. Các quan hệ extend được dùng cho các nhánh phát sinh như thanh toán tiền mặt, chuyển khoản QR, xác nhận đã chuyển khoản và cấp mã dịch vụ sau khi đơn hàng được xác nhận." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "2.6. Thiết kế cơ sở dữ liệu"))
$body.Add((New-Placeholder "Hình 2.2: Sơ đồ ERD/cơ sở dữ liệu VietExplore"))
$body.Add((New-Table @(
  @("Bảng", "Chức năng chính"),
  @("users", "Lưu thông tin tài khoản, vai trò user/admin và hồ sơ cá nhân."),
  @("tours", "Lưu thông tin tour, giá, lịch trình, số chỗ còn lại, trạng thái nổi bật/khuyến mãi."),
  @("hotels", "Lưu thông tin khách sạn, thành phố, số sao, giá phòng, tiện nghi."),
  @("vehicles", "Lưu thông tin xe thuê, loại xe, số chỗ, giá thuê theo ngày."),
  @("products", "Lưu sản phẩm shop du lịch, danh mục, giá, tồn kho."),
  @("news", "Lưu bài viết tin tức, danh mục, ảnh, tóm tắt và nội dung."),
  @("cart_items", "Lưu các item trong giỏ hàng của từng user, gồm item_type và booking_data."),
  @("orders", "Lưu đơn hàng, tổng tiền, trạng thái, thông tin khách hàng và phương thức thanh toán."),
  @("order_items", "Lưu chi tiết từng item trong đơn hàng, booking_data, subtotal và mã dịch vụ."),
  @("feedbacks", "Lưu góp ý/đánh giá của khách hàng, trạng thái kiểm duyệt."),
  @("chat_messages", "Lưu tin nhắn giữa người dùng và admin.")
)))
$body.Add((New-Heading2 "2.7. Thiết kế API"))
$body.Add((New-Table @(
  @("Nhóm API", "Endpoint tiêu biểu"),
  @("Auth", "POST /api/auth/register, POST /api/auth/login, GET /api/auth/profile"),
  @("Tour", "GET /api/tours, GET /api/tours/featured, GET /api/tours/hot-deals, GET /api/tours/:id"),
  @("Hotel", "GET /api/hotels, GET /api/hotels/:id"),
  @("Vehicle", "GET /api/vehicles, GET /api/vehicles/search"),
  @("Product", "GET /api/products, GET /api/products/:id"),
  @("News", "GET /api/news, GET /api/news/:id, GET /api/news/slug/:slug"),
  @("Cart", "GET /api/cart, GET /api/cart/summary, POST /api/cart, PUT /api/cart/:id, DELETE /api/cart/:id"),
  @("Order", "POST /api/orders, GET /api/orders/my-orders, GET /api/orders/:id"),
  @("Feedback", "POST /api/feedbacks, GET /api/feedbacks"),
  @("Admin", "GET /api/admin/dashboard, CRUD dữ liệu, quản lý đơn hàng, duyệt đánh giá"),
  @("Search", "GET /api/search?keyword=")
)))
$body.Add((New-PageBreak))

$body.Add((New-Heading1 "CHƯƠNG 3. CÀI ĐẶT VÀ TRIỂN KHAI HỆ THỐNG"))
$body.Add((New-Heading2 "3.1. Môi trường phát triển"))
$body.Add((New-Paragraph "Hệ thống được phát triển trên môi trường local. Frontend chạy bằng Vite tại cổng 5173. Backend Express chạy tại cổng 5000. MySQL được chạy thông qua XAMPP tại cổng 3306. Frontend gọi API qua địa chỉ http://localhost:5000/api hoặc thông qua proxy trong cấu hình Vite." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "3.2. Cấu trúc backend"))
$body.Add((New-Paragraph "Backend được tổ chức theo các thư mục config, controllers, middleware, routes, sql và server.js. File config/db.js tạo pool kết nối MySQL bằng mysql2/promise. Middleware authMiddleware.js xác thực JWT. Các controller xử lý nghiệp vụ riêng cho từng nhóm chức năng như auth, tour, hotel, vehicle, product, cart, order, feedback, news, search và admin. Các route được mount dưới tiền tố /api." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "3.3. Cấu trúc frontend"))
$body.Add((New-Paragraph "Frontend được xây dựng bằng ReactJS, chia thành các page và component tương ứng với từng nghiệp vụ. Các trang chính gồm HomePage, TourPage, HotelPage, VehiclePage, ShopPage, NewsPage, AccountPage, CartPage, CheckoutPage và AdminPage. Các service frontend chịu trách nhiệm gọi API, truyền token khi cần và xử lý dữ liệu trả về." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "3.4. Chức năng người dùng"))
$body.Add((New-Heading3 "3.4.1. Đăng ký, đăng nhập và quản lý tài khoản"))
$body.Add((New-Paragraph "Người dùng có thể đăng ký tài khoản mới bằng họ tên, email, số điện thoại và mật khẩu. Backend kiểm tra dữ liệu đầu vào, kiểm tra email tồn tại, mã hóa mật khẩu và lưu vào bảng users. Khi đăng nhập thành công, hệ thống trả về token JWT và thông tin user. Trang tài khoản cho phép người dùng xem email, cập nhật họ tên, số điện thoại, ngày sinh, quốc tịch và địa chỉ. Thông tin đã lưu sẽ được hiển thị lại trong các lần đăng nhập sau." "Normal" "both" 26 $false 80 80))
$body.Add((New-Placeholder "Hình 3.2: Giao diện đăng nhập, đăng ký và tài khoản"))
$body.Add((New-Heading3 "3.4.2. Trang chủ"))
$body.Add((New-Paragraph "Trang chủ VietExplore giữ vai trò giới thiệu nhanh các nhóm nội dung quan trọng như tour nổi bật hôm nay, flash sale du lịch hè, khám phá điểm đến, combo du lịch, đánh giá từ khách hàng và cẩm nang du lịch. Các mục này được liên kết tới các trang chức năng như tour, khách sạn, thuê xe, shop du lịch và tin tức. Thanh tìm kiếm trên homepage điều hướng theo từ khóa để người dùng tiếp cận nhanh nội dung phù hợp." "Normal" "both" 26 $false 80 80))
$body.Add((New-Placeholder "Hình 3.1: Giao diện trang chủ VietExplore"))
$body.Add((New-Heading3 "3.4.3. Tour du lịch"))
$body.Add((New-Paragraph "Trang tour hiển thị danh sách tour, tour nổi bật và tour khuyến mãi. Người dùng có thể lọc tour theo khu vực, loại tour, khoảng giá, thời gian và từ khóa. Mỗi tour có thông tin ảnh, tên tour, địa điểm, thời gian, giá, đánh giá, số chỗ còn lại và nút xem chi tiết/thêm vào giỏ. Khi tour hết chỗ, hệ thống không cho thêm vào giỏ và hiển thị thông báo hết hàng." "Normal" "both" 26 $false 80 80))
$body.Add((New-Placeholder "Hình 3.3: Giao diện danh sách tour và chi tiết tour"))
$body.Add((New-Heading3 "3.4.4. Khách sạn, thuê xe và shop du lịch"))
$body.Add((New-Paragraph "Trang khách sạn cho phép lọc theo thành phố, số sao, giá và từ khóa. Trang thuê xe cho phép lọc theo số chỗ, loại xe, giá và tính tiền thuê theo số ngày. Trang shop du lịch hiển thị sản phẩm, lọc theo danh mục, giá, từ khóa và kiểm tra tồn kho trước khi thêm vào giỏ hàng. Các dữ liệu này được đồng bộ với trang admin, nghĩa là khi admin thêm, sửa hoặc xóa dữ liệu thì phía người dùng sẽ hiển thị theo dữ liệu mới." "Normal" "both" 26 $false 80 80))
$body.Add((New-Placeholder "Hình 3.4: Giao diện khách sạn, thuê xe và shop du lịch"))
$body.Add((New-Heading3 "3.4.5. Tin tức và sự kiện"))
$body.Add((New-Paragraph "Trang tin tức hiển thị danh sách bài viết, hỗ trợ lọc theo danh mục và tìm kiếm. Khi bấm xem chi tiết, người dùng được chuyển sang trang bài viết riêng với nội dung dài, ảnh, ngày đăng, danh mục và danh sách bài viết liên quan. Chức năng này giúp website có thêm nội dung tư vấn du lịch, kinh nghiệm đi tour và cẩm nang chuẩn bị chuyến đi." "Normal" "both" 26 $false 80 80))
$body.Add((New-Placeholder "Hình 3.5: Giao diện danh sách và chi tiết tin tức"))
$body.Add((New-Heading3 "3.4.6. Giỏ hàng và thanh toán"))
$body.Add((New-Paragraph "Giỏ hàng hỗ trợ nhiều loại item gồm tour, khách sạn, thuê xe và sản phẩm shop. Với tour, booking_data lưu ngày khởi hành, số người lớn, số trẻ em, điểm đón và ghi chú. Với khách sạn, booking_data lưu ngày nhận phòng, ngày trả phòng, số phòng, số khách và số đêm. Với thuê xe, booking_data lưu điểm đón, điểm trả, ngày thuê, số ngày thuê và loại xe. Với sản phẩm shop, giỏ hàng lưu số lượng, giá, tồn kho và tạm tính." "Normal" "both" 26 $false 80 80))
$body.Add((New-Paragraph "Trang giỏ hàng được thiết kế riêng, chia nhóm item theo loại dịch vụ. Người dùng có thể tăng/giảm số lượng, xóa item, xóa toàn bộ giỏ, xem tổng tiền và chuyển sang trang thanh toán. Header có biểu tượng giỏ hàng kèm badge số lượng, đồng thời có mini cart hiển thị item mới nhất, tổng tiền, nút xem giỏ hàng và nút thanh toán." "Normal" "both" 26 $false 80 80))
$body.Add((New-Placeholder "Hình 3.6: Giao diện giỏ hàng, mini cart và checkout"))
$body.Add((New-Heading3 "3.4.7. Đơn hàng và mã dịch vụ"))
$body.Add((New-Paragraph "Khi người dùng thanh toán, hệ thống tạo đơn hàng từ các item trong giỏ. Nếu chọn tiền mặt, đơn hàng chuyển sang trạng thái chờ xác nhận. Nếu chọn chuyển khoản QR, hệ thống hiển thị thông tin chuyển khoản và người dùng có thể bấm xác nhận đã chuyển khoản. Sau khi admin chuyển đơn sang trạng thái đã thanh toán hoặc đã xác nhận, hệ thống cấp mã dịch vụ cho từng item để người dùng nhận diện tour, phòng hoặc dịch vụ đã đặt." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading3 "3.4.8. Đánh giá, góp ý và chatbox"))
$body.Add((New-Paragraph "Người dùng phải đăng nhập mới được gửi đánh giá. Đánh giá sau khi gửi sẽ ở trạng thái chờ duyệt và chỉ hiển thị trên homepage khi admin duyệt. Chức năng góp ý cho phép khách hàng gửi phản hồi về dịch vụ. Chatbox giúp người dùng trao đổi với admin; khi người dùng gửi tin nhắn đầu tiên, hệ thống có phản hồi tự động hướng dẫn liên hệ hotline, email, đặt tour, kiểm tra đơn hàng và thanh toán." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "3.5. Chức năng quản trị"))
$body.Add((New-Paragraph "Trang admin được xây dựng riêng cho tài khoản có quyền quản trị. Giao diện admin sử dụng màu chủ đạo hồng-cam đồng bộ với thương hiệu VietExplore. Sidebar gồm các mục tổng quan, người dùng, đơn hàng, chat, quản lý tour, khách sạn, thuê xe, shop du lịch, tin tức và góp ý." "Normal" "both" 26 $false 80 80))
$body.Add((New-Placeholder "Hình 3.7: Giao diện dashboard admin"))
$body.Add((New-Heading3 "3.5.1. Dashboard"))
$body.Add((New-Paragraph "Dashboard hiển thị các số liệu tổng quan như tổng người dùng, tổng tour, tổng khách sạn, tổng xe cho thuê, tổng sản phẩm shop, tổng đơn hàng, doanh thu tạm tính và góp ý mới. Ngoài ra, dashboard có phần theo dõi trạng thái đơn hàng gồm đơn chờ xác nhận, đơn chờ thanh toán QR, đơn đã thanh toán, đơn đã hủy và đơn hoàn thành. Các cảnh báo quan trọng có thể bấm để chuyển đến khu vực liên quan." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading3 "3.5.2. Quản lý dữ liệu dịch vụ"))
$body.Add((New-Paragraph "Admin có thể thêm, sửa, xóa tour, khách sạn, thuê xe, sản phẩm shop và tin tức. Các form quản trị hỗ trợ chọn ảnh từ máy tính và upload lên backend. Sau khi lưu, ảnh và dữ liệu được đồng bộ sang trang người dùng. Mục quản lý tour có thêm các tùy chọn tour nổi bật và tour khuyến mãi, đồng thời hỗ trợ đánh giá số lẻ như 4.7 hoặc 4.8." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading3 "3.5.3. Quản lý đơn hàng"))
$body.Add((New-Paragraph "Admin có thể xem danh sách đơn hàng, xem chi tiết từng đơn, phân biệt phương thức thanh toán tiền mặt hoặc chuyển khoản, cập nhật trạng thái đơn hàng và xác nhận thanh toán QR. Khi trạng thái đơn hàng phù hợp, hệ thống tự động cấp mã dịch vụ cho từng item. Điều này giúp người dùng có mã nhận diện tour, phòng hoặc dịch vụ đã đặt." "Normal" "both" 26 $false 80 80))
$body.Add((New-Placeholder "Hình 3.8: Giao diện quản lý đơn hàng admin"))
$body.Add((New-Heading3 "3.5.4. Quản lý người dùng, đánh giá và góp ý"))
$body.Add((New-Paragraph "Admin có thể xem danh sách tài khoản, chỉnh sửa thông tin cơ bản, đặt lại mật khẩu và xóa tài khoản khi cần. Đối với đánh giá khách hàng, admin có quyền duyệt hoặc từ chối. Chỉ các đánh giá được duyệt mới xuất hiện tại mục đánh giá khách hàng trên homepage. Góp ý của khách hàng được lưu vào cơ sở dữ liệu và hiển thị trong trang admin để theo dõi." "Normal" "both" 26 $false 80 80))
$body.Add((New-PageBreak))

$body.Add((New-Heading1 "CHƯƠNG 4. KIỂM THỬ HỆ THỐNG"))
$body.Add((New-Heading2 "4.1. Mục tiêu kiểm thử"))
$body.Add((New-Paragraph "Mục tiêu kiểm thử là đảm bảo các chức năng chính của hệ thống hoạt động đúng theo yêu cầu, frontend kết nối được backend, dữ liệu lưu xuống MySQL chính xác, phân quyền user/admin hoạt động đúng và các luồng đặt hàng không bị lỗi dữ liệu." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "4.2. Kịch bản kiểm thử chức năng"))
$body.Add((New-Table @(
  @("STT", "Chức năng", "Kết quả mong đợi"),
  @("1", "Đăng ký tài khoản", "Tạo user mới, mật khẩu được mã hóa, trả về thông báo thành công."),
  @("2", "Đăng nhập", "Trả về token JWT và thông tin user."),
  @("3", "Xem danh sách tour", "Hiển thị danh sách tour từ cơ sở dữ liệu."),
  @("4", "Lọc tour theo giá/từ khóa", "Chỉ hiển thị tour phù hợp điều kiện lọc."),
  @("5", "Thêm tour vào giỏ", "Nếu đã đăng nhập và còn chỗ thì item được thêm vào giỏ, badge cập nhật."),
  @("6", "Thêm sản phẩm hết hàng", "Hệ thống không cho thêm và hiển thị thông báo lỗi."),
  @("7", "Thanh toán tiền mặt", "Tạo đơn hàng trạng thái chờ xác nhận."),
  @("8", "Thanh toán QR", "Tạo đơn hàng chờ thanh toán, hiển thị thông tin chuyển khoản."),
  @("9", "Admin xác nhận đơn", "Đơn được cập nhật trạng thái và cấp mã dịch vụ."),
  @("10", "Gửi đánh giá", "Đánh giá được lưu ở trạng thái chờ duyệt."),
  @("11", "Admin duyệt đánh giá", "Đánh giá xuất hiện trên homepage."),
  @("12", "CRUD dữ liệu admin", "Dữ liệu thêm/sửa/xóa được đồng bộ sang trang người dùng.")
)))
$body.Add((New-Heading2 "4.3. Kiểm thử API"))
$body.Add((New-Paragraph "Các API được kiểm thử bằng trình duyệt, Postman hoặc Thunder Client. Một số API quan trọng gồm GET /api/health, POST /api/auth/register, POST /api/auth/login, GET /api/auth/profile, GET /api/tours, GET /api/search, POST /api/cart, GET /api/cart, POST /api/orders và các API admin. Kết quả phản hồi cần đúng cấu trúc JSON thống nhất gồm success, message và data." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "4.4. Kiểm thử giao diện"))
$body.Add((New-Paragraph "Giao diện được kiểm tra trên trình duyệt với frontend chạy tại localhost:5173. Các thao tác kiểm thử gồm điều hướng giữa các trang, đăng nhập/đăng xuất, mở mini cart, thêm item, thay đổi số lượng, lọc dữ liệu, xem chi tiết tin tức, gửi đánh giá và thao tác trong trang admin. Trang chủ được giữ nguyên layout và CSS chính, các chức năng được tích hợp sao cho không phá vỡ giao diện ban đầu." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "4.5. Đánh giá kết quả"))
$body.Add((New-Paragraph "Hệ thống đã đáp ứng được các luồng nghiệp vụ chính của website du lịch: hiển thị dịch vụ, tìm kiếm, giỏ hàng, đặt hàng, quản lý đơn hàng, quản trị dữ liệu, duyệt đánh giá và chat hỗ trợ. Backend kết nối được MySQL và API trả dữ liệu cho frontend. Một số chức năng nâng cao như thanh toán trực tuyến thật, gửi email tự động, phân quyền chi tiết theo từng quyền nhỏ và báo cáo thống kê doanh thu nâng cao có thể phát triển thêm ở các phiên bản sau." "Normal" "both" 26 $false 80 80))
$body.Add((New-PageBreak))

$body.Add((New-Heading1 "KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN"))
$body.Add((New-Heading2 "1. Kết quả đạt được"))
$body.Add((New-Paragraph "Đồ án đã xây dựng được website du lịch VietExplore gồm frontend ReactJS, backend ExpressJS và cơ sở dữ liệu MySQL. Hệ thống có các chức năng dành cho người dùng như đăng ký, đăng nhập, quản lý tài khoản, xem dịch vụ, tìm kiếm, giỏ hàng, thanh toán, xem đơn hàng, gửi đánh giá, góp ý và chat. Phía admin có dashboard, quản lý người dùng, quản lý tour, khách sạn, thuê xe, shop du lịch, tin tức, đơn hàng, duyệt đánh giá và xem góp ý. Các chức năng cốt lõi đã được kết nối với database và có API phục vụ frontend." "Normal" "both" 26 $false 80 80))
$body.Add((New-Heading2 "2. Hạn chế"))
$body.Add((New-Bullet "Hệ thống mới chạy ở môi trường local, chưa triển khai lên server thật."))
$body.Add((New-Bullet "Thanh toán QR mới dừng ở mức mô phỏng xác nhận chuyển khoản, chưa tích hợp cổng thanh toán tự động."))
$body.Add((New-Bullet "Chưa có chức năng gửi email tự động cho người dùng khi đơn hàng được xác nhận."))
$body.Add((New-Bullet "Thống kê doanh thu và báo cáo nghiệp vụ mới ở mức cơ bản."))
$body.Add((New-Bullet "Phân quyền admin/user đã có nhưng chưa tách nhỏ quyền theo từng vai trò quản trị viên."))
$body.Add((New-Heading2 "3. Hướng phát triển"))
$body.Add((New-Bullet "Triển khai website lên hosting/server thật, cấu hình domain và HTTPS."))
$body.Add((New-Bullet "Tích hợp cổng thanh toán như VNPay, Momo hoặc chuyển khoản tự động qua ngân hàng."))
$body.Add((New-Bullet "Tự động gửi email xác nhận đơn hàng, mã dịch vụ và hóa đơn cho khách hàng."))
$body.Add((New-Bullet "Bổ sung voucher, mã giảm giá, chương trình khách hàng thân thiết."))
$body.Add((New-Bullet "Nâng cấp dashboard với biểu đồ doanh thu thật, thống kê lượt đặt theo tháng và thống kê sản phẩm bán chạy."))
$body.Add((New-Bullet "Bổ sung phân quyền chi tiết cho nhiều cấp quản trị như quản lý đơn hàng, quản lý nội dung và chăm sóc khách hàng."))

$body.Add((New-Heading1 "TÀI LIỆU THAM KHẢO"))
$body.Add((New-Paragraph "[1] React Documentation, https://react.dev/" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "[2] Express.js Documentation, https://expressjs.com/" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "[3] MySQL Documentation, https://dev.mysql.com/doc/" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "[4] JSON Web Token Introduction, https://jwt.io/introduction" "Normal" "left" 26 $false 40 40))
$body.Add((New-Paragraph "[5] Vite Documentation, https://vitejs.dev/" "Normal" "left" 26 $false 40 40))

$documentXml = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    $($body -join "`n")
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1134" w:bottom="1440" w:left="1134" w:header="720" w:footer="720" w:gutter="0"/>
    </w:sectPr>
  </w:body>
</w:document>
"@

$stylesXml = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="26"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:line="360" w:lineRule="auto"/></w:pPr></w:pPrDefault>
  </w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal">
    <w:name w:val="Normal"/>
    <w:qFormat/>
    <w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="26"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Title">
    <w:name w:val="Title"/>
    <w:qFormat/>
    <w:rPr><w:b/><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="40"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading1">
    <w:name w:val="heading 1"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:keepNext/><w:outlineLvl w:val="0"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="E6007E"/><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="32"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading2">
    <w:name w:val="heading 2"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:keepNext/><w:outlineLvl w:val="1"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="222222"/><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="30"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Heading3">
    <w:name w:val="heading 3"/>
    <w:basedOn w:val="Normal"/>
    <w:next w:val="Normal"/>
    <w:qFormat/>
    <w:pPr><w:keepNext/><w:outlineLvl w:val="2"/></w:pPr>
    <w:rPr><w:b/><w:color w:val="444444"/><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="28"/></w:rPr>
  </w:style>
  <w:style w:type="paragraph" w:styleId="Placeholder">
    <w:name w:val="Placeholder"/>
    <w:basedOn w:val="Normal"/>
    <w:rPr><w:b/><w:color w:val="FF6600"/><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman"/><w:sz w:val="26"/></w:rPr>
  </w:style>
</w:styles>
"@

$contentTypes = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
</Types>
"@

$rels = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>
"@

$documentRels = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>
"@

$settings = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:zoom w:percent="100"/>
</w:settings>
"@

[System.IO.File]::WriteAllText((Join-Path $tempRoot "[Content_Types].xml"), $contentTypes, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "_rels/.rels"), $rels, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "word/document.xml"), $documentXml, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "word/styles.xml"), $stylesXml, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "word/settings.xml"), $settings, [System.Text.Encoding]::UTF8)
[System.IO.File]::WriteAllText((Join-Path $tempRoot "word/_rels/document.xml.rels"), $documentRels, [System.Text.Encoding]::UTF8)

if (Test-Path -LiteralPath $outputPath) {
  Remove-Item -LiteralPath $outputPath -Force
}

Add-Type -AssemblyName System.IO.Compression
$outStream = [System.IO.File]::Open($outputPath, [System.IO.FileMode]::Create, [System.IO.FileAccess]::ReadWrite, [System.IO.FileShare]::None)
$archive = New-Object System.IO.Compression.ZipArchive($outStream, [System.IO.Compression.ZipArchiveMode]::Create)
try {
  $basePath = (Resolve-Path -LiteralPath $tempRoot).Path
  foreach ($file in Get-ChildItem -LiteralPath $tempRoot -Recurse -File) {
    $relativePath = $file.FullName.Substring($basePath.Length).TrimStart('\', '/')
    $entryName = $relativePath.Replace('\', '/')
    $entry = $archive.CreateEntry($entryName)
    $entryStream = $entry.Open()
    $fileStream = [System.IO.File]::OpenRead($file.FullName)
    try {
      $fileStream.CopyTo($entryStream)
    } finally {
      $fileStream.Dispose()
      $entryStream.Dispose()
    }
  }
} finally {
  $archive.Dispose()
  $outStream.Dispose()
}
Remove-Item -LiteralPath $tempRoot -Recurse -Force

Write-Output $outputPath
