# VietExplore - Website Du Lich

VietExplore la website du lich duoc xay dung voi ReactJS, Node.js, Express.js va MySQL. He thong ho tro nguoi dung tim kiem, xem thong tin dich vu du lich, them vao gio hang, thanh toan va theo doi don hang. Trang quan tri cho phep admin quan ly du lieu tour, khach san, thue xe, shop du lich, tin tuc, don hang, nguoi dung, gop y va chat voi khach hang.

## Cong Nghe Su Dung

### Frontend

- ReactJS
- Vite
- JavaScript JSX
- CSS thuan
- Fetch API
- localStorage de luu JWT va thong tin dang nhap

### Backend

- Node.js
- Express.js
- MySQL
- mysql2/promise
- cors
- dotenv
- bcryptjs
- jsonwebtoken
- multer
- nodemon

### Database

- MySQL chay bang XAMPP
- Database: `vietexplore_db`

## Chuc Nang Nguoi Dung

- Dang ky tai khoan.
- Dang nhap, dang xuat bang JWT.
- Xem va cap nhat thong tin ca nhan.
- Doi mat khau.
- Xem trang chu VietExplore.
- Tim kiem noi dung tren website.
- Xem danh sach tour du lich.
- Loc tour theo khu vuc, loai tour, gia va tu khoa.
- Xem tour noi bat va tour khuyen mai.
- Xem chi tiet tour.
- Them tour vao gio hang voi thong tin ngay khoi hanh, so nguoi lon, so tre em, diem don va ghi chu.
- Xem danh sach khach san.
- Loc khach san theo thanh pho, so sao, gia va tu khoa.
- Them khach san vao gio hang voi ngay nhan phong, ngay tra phong, so phong, so khach va so dem.
- Xem danh sach xe du lich.
- Loc xe theo so cho, loai xe va gia.
- Them dich vu thue xe vao gio hang voi diem don, diem tra, ngay thue va so ngay thue.
- Xem shop du lich.
- Loc san pham theo danh muc, gia va tu khoa.
- Xem chi tiet san pham, ton kho va them vao gio hang.
- Xem danh sach tin tuc va su kien.
- Xem chi tiet bai viet va bai viet lien quan.
- Gui gop y khach hang.
- Gui danh gia sau khi dang nhap. Danh gia can admin duyet truoc khi hien thi tren trang chu.
- Chat voi admin qua chatbox.
- Xem gio hang rieng tai `/cart`.
- Xem mini cart khi bam icon gio hang.
- Cap nhat so luong item trong gio.
- Xoa item va xoa toan bo gio hang.
- Thanh toan don hang bang tien mat.
- Thanh toan bang chuyen khoan QR.
- Xac nhan da chuyen khoan.
- Xem lich su don hang va ma dich vu sau khi admin xac nhan.

## Chuc Nang Admin

- Dang nhap bang tai khoan admin.
- Xem dashboard tong quan he thong.
- Xem tong nguoi dung, tong tour, tong khach san, tong xe cho thue, tong san pham, tong don hang va doanh thu tam tinh.
- Xem canh bao don hang cho xac nhan, don cho thanh toan QR, san pham sap het hang va gop y/danh gia cho duyet.
- Quan ly nguoi dung.
- Dat lai mat khau nguoi dung.
- Xoa tai khoan nguoi dung.
- Quan ly tour du lich: them, sua, xoa, upload anh.
- Quan ly khach san: them, sua, xoa, upload anh.
- Quan ly thue xe: them, sua, xoa, upload anh.
- Quan ly shop du lich: them, sua, xoa, upload anh, cap nhat ton kho.
- Quan ly tin tuc: them, sua, xoa, upload anh va noi dung bai viet.
- Quan ly don hang.
- Xem chi tiet don hang.
- Phan loai don theo tien mat hoac chuyen khoan.
- Cap nhat trang thai don hang:
  - Cho xac nhan
  - Cho thanh toan
  - Da thanh toan
  - Da xac nhan
  - Da huy
  - Hoan thanh
- Cap ma dat cho va ma dich vu khi don hang duoc thanh toan hoac xac nhan.
- Duyet hoac tu choi danh gia khach hang.
- Xem danh sach gop y.
- Chat voi nguoi dung.

## API Backend Chinh

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/profile`
- `PUT /api/auth/profile`
- `PUT /api/auth/change-password`

### Tour

- `GET /api/tours`
- `GET /api/tours/featured`
- `GET /api/tours/hot-deals`
- `GET /api/tours/:id`
- `GET /api/tours/slug/:slug`

### Khach San

- `GET /api/hotels`
- `GET /api/hotels/:id`

### Thue Xe

- `GET /api/vehicles`
- `GET /api/vehicles/search`

### Shop Du Lich

- `GET /api/products`
- `GET /api/products/:id`

### Tin Tuc

- `GET /api/news`
- `GET /api/news/:id`
- `GET /api/news/slug/:slug`

### Gio Hang

- `GET /api/cart`
- `POST /api/cart`
- `PUT /api/cart/:id`
- `DELETE /api/cart/:id`
- `DELETE /api/cart`

### Don Hang

- `POST /api/orders`
- `GET /api/orders/my-orders`
- `PUT /api/orders/:id/confirm-transfer`

### Gop Y Va Danh Gia

- `POST /api/feedbacks`
- `GET /api/feedbacks`

### Tim Kiem

- `GET /api/search?keyword=`

### Chat

- `GET /api/chat/me`
- `POST /api/chat/messages`

### Admin

- `GET /api/admin/dashboard`
- `POST /api/admin/upload/:type`
- `GET /api/admin/users`
- `PUT /api/admin/users/:id/password`
- `DELETE /api/admin/users/:id`
- `GET /api/admin/tours`
- `POST /api/admin/tours`
- `PUT /api/admin/tours/:id`
- `DELETE /api/admin/tours/:id`
- `GET /api/admin/hotels`
- `POST /api/admin/hotels`
- `PUT /api/admin/hotels/:id`
- `DELETE /api/admin/hotels/:id`
- `GET /api/admin/vehicles`
- `POST /api/admin/vehicles`
- `PUT /api/admin/vehicles/:id`
- `DELETE /api/admin/vehicles/:id`
- `GET /api/admin/products`
- `POST /api/admin/products`
- `PUT /api/admin/products/:id`
- `DELETE /api/admin/products/:id`
- `GET /api/admin/news`
- `POST /api/admin/news`
- `PUT /api/admin/news/:id`
- `DELETE /api/admin/news/:id`
- `GET /api/admin/orders`
- `GET /api/admin/orders/:id`
- `PUT /api/admin/orders/:id/status`
- `GET /api/admin/feedbacks`
- `PUT /api/admin/feedbacks/:id/status`
- `GET /api/admin/chat/conversations`
- `GET /api/admin/chat/conversations/:id/messages`
- `POST /api/admin/chat/conversations/:id/messages`

## Cau Truc Thu Muc

```text
VietExplore/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── sql/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

## Cai Dat Va Chay Project

### 1. Clone project

```bash
git clone https://github.com/hoang140404/Vietexplore.git
cd Vietexplore
```

### 2. Cai dat backend

```bash
cd backend
npm install
```

Tao file `.env` trong thu muc `backend`:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=vietexplore_db
DB_PORT=3306
JWT_SECRET=vietexplore_secret_key
JWT_EXPIRES_IN=7d
```

Import database trong phpMyAdmin:

```text
backend/sql/vietexplore.sql
```

Chay backend:

```bash
npm run dev
```

Backend chay tai:

```text
http://localhost:5000
```

Kiem tra API:

```text
http://localhost:5000/api/health
```

### 3. Cai dat frontend

Mo terminal moi:

```bash
cd frontend
npm install
npm run dev
```

Frontend chay tai:

```text
http://localhost:5173
```

## Tai Khoan Mau

Mat khau mau trong database seed:

```text
123456
```

Admin:

```text
Email: admin@vietexplore.com
Password: 123456
```

User:

```text
Email: user@gmail.com
Password: 123456
```

## Ghi Chu

- File `.env` khong duoc dua len GitHub.
- Thu muc `node_modules`, `dist`, `backend/uploads` khong duoc dua len GitHub.
- GitHub Pages chi chay duoc frontend tinh, khong chay truc tiep backend Node.js va MySQL XAMPP.
- De chay day du chuc nang, can bat MySQL trong XAMPP, import database va chay backend local.

## Trang Thai Hoan Thien

Da hoan thien cac chuc nang chinh cua website:

- Frontend user.
- Backend API.
- Database MySQL.
- Auth JWT.
- Gio hang.
- Thanh toan tien mat va QR.
- Don hang.
- Admin dashboard.
- CRUD du lieu admin.
- Upload anh admin.
- Duyet danh gia.
- Gop y.
- Chatbox user-admin.

Mot so phan co the phat trien them:

- Tich hop cong thanh toan that.
- Gui email tu dong khi don hang duoc xac nhan.
- Trien khai backend va database len server online.
- Bo sung thong ke doanh thu nang cao.
- Bo sung phan quyen chi tiet cho nhieu cap admin.
