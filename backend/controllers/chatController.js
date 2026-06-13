import db from "../config/db.js";

const FIRST_CHAT_AUTO_REPLY = `Xin chào quý khách, VietExplore rất vui được hỗ trợ.

Nếu quý khách cần hỗ trợ về tài khoản, đăng nhập website, đặt tour hoặc kiểm tra đơn hàng, vui lòng liên hệ hotline 0328623316 hoặc email Hoang@vietexplore.com.

Khi gửi email, quý khách vui lòng ghi rõ:
- Họ và tên
- Số điện thoại liên hệ
- Mã đơn hàng hoặc tên tour đã đặt nếu có
- Nội dung cần hỗ trợ

Thông tin đặt tour, lịch trình, giá tour và chương trình khuyến mãi được cập nhật trực tiếp trên website VietExplore.

Với giấy tờ cần thiết khi đặt tour như căn cước công dân, hộ chiếu, thông tin khách đi tour hoặc yêu cầu đặc biệt, quý khách có thể gửi qua biểu mẫu hỗ trợ trên website hoặc gửi về email Hoang@vietexplore.com.

Vé tour, phiếu xác nhận đặt tour, hóa đơn và thông tin liên quan sẽ được VietExplore gửi qua email sau khi đơn hàng được xác nhận.

Hướng dẫn thanh toán:
- Quý khách có thể thanh toán tiền mặt khi được nhân viên xác nhận.
- Hoặc thanh toán chuyển khoản bằng mã QR hiển thị trên website sau khi đặt tour.
- Khi chuyển khoản, vui lòng ghi đúng nội dung thanh toán theo mã đơn hàng để VietExplore dễ kiểm tra và xác nhận.

Nếu cần hỗ trợ thêm, quý khách vui lòng để lại câu hỏi, họ tên và số điện thoại. Nhân viên VietExplore sẽ phản hồi trong thời gian sớm nhất.

VietExplore cảm ơn quý khách đã tin tưởng và lựa chọn dịch vụ của chúng tôi.`;

const CHATBOX_AUTO_REPLY_MESSAGE = `Xin chào quý khách, VietExplore xin hỗ trợ thông tin như sau:

Nếu quý khách cần hỗ trợ về tài khoản, đăng nhập website, đặt tour hoặc kiểm tra thông tin đơn hàng, vui lòng liên hệ hotline: 0328623316 hoặc email: Hoang@vietexplore.com.

Khi gửi email, quý khách vui lòng ghi rõ:
- Họ và tên
- Số điện thoại liên hệ
- Mã đơn hàng hoặc tên tour đã đặt nếu có
- Nội dung cần hỗ trợ

Thông tin đặt tour, lịch trình, giá tour và các chương trình khuyến mãi được cập nhật trực tiếp trên website VietExplore.

Đối với các giấy tờ cần thiết khi đặt tour, ví dụ căn cước công dân, hộ chiếu, thông tin khách đi tour hoặc yêu cầu đặc biệt, quý khách có thể gửi trực tuyến qua biểu mẫu hỗ trợ trên website VietExplore hoặc gửi về email: Hoang@vietexplore.com.

Vé tour, phiếu xác nhận đặt tour, hóa đơn và các thông tin liên quan sẽ được VietExplore gửi qua email của quý khách sau khi đơn hàng được xác nhận.

Hướng dẫn thanh toán:
- Quý khách có thể thanh toán bằng tiền mặt khi được nhân viên xác nhận.
- Hoặc thanh toán chuyển khoản bằng mã QR hiển thị trên website sau khi đặt tour.
- Khi chuyển khoản, vui lòng ghi đúng nội dung thanh toán theo mã đơn hàng để VietExplore dễ dàng kiểm tra và xác nhận.

Nếu có vấn đề khác, quý khách vui lòng để lại câu hỏi, họ tên và số điện thoại. Nhân viên VietExplore sẽ liên hệ và phản hồi trong thời gian sớm nhất.

VietExplore cảm ơn quý khách đã tin tưởng và lựa chọn dịch vụ du lịch của chúng tôi.`;

const SHORT_CHATBOX_AUTO_REPLY_MESSAGE = `Xin chào quý khách, VietExplore rất vui được hỗ trợ.

Quý khách cần hỗ trợ về tài khoản, đặt tour, thanh toán hoặc kiểm tra đơn hàng có thể liên hệ hotline 0328623316 hoặc email Hoang@vietexplore.com.

Để được xử lý nhanh hơn, vui lòng gửi kèm họ tên, số điện thoại, mã đơn hàng hoặc tên tour nếu có, cùng nội dung cần hỗ trợ.

Thông tin tour, lịch trình, giá và khuyến mãi được cập nhật trực tiếp trên website. Quý khách có thể kiểm tra giỏ hàng tại /cart và tiếp tục thanh toán tại /checkout.

Các giấy tờ như căn cước công dân, hộ chiếu, thông tin khách đi tour hoặc yêu cầu đặc biệt có thể gửi qua biểu mẫu hỗ trợ hoặc email trên.

Sau khi đơn hàng được xác nhận, VietExplore sẽ gửi vé tour, phiếu xác nhận và hóa đơn qua email. Quý khách có thể thanh toán tiền mặt khi nhân viên xác nhận hoặc chuyển khoản bằng mã QR trên website. Khi chuyển khoản, vui lòng ghi đúng nội dung theo mã đơn hàng.

Nếu cần hỗ trợ thêm, quý khách hãy để lại câu hỏi, họ tên và số điện thoại. Nhân viên VietExplore sẽ phản hồi trong thời gian sớm nhất.`;

const ensureChatTables = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS chat_conversations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      status ENUM('open','closed') DEFAULT 'open',
      last_message_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_chat_user (user_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      conversation_id INT NOT NULL,
      sender_id INT NOT NULL,
      sender_role ENUM('user','admin') NOT NULL,
      message TEXT NOT NULL,
      is_read TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (conversation_id) REFERENCES chat_conversations(id) ON DELETE CASCADE,
      FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
};

const getOrCreateConversation = async (userId) => {
  await ensureChatTables();

  const [rows] = await db.query(
    "SELECT * FROM chat_conversations WHERE user_id = ?",
    [userId]
  );

  if (rows.length > 0) {
    return rows[0];
  }

  const [result] = await db.query(
    "INSERT INTO chat_conversations (user_id) VALUES (?)",
    [userId]
  );

  const [createdRows] = await db.query(
    "SELECT * FROM chat_conversations WHERE id = ?",
    [result.insertId]
  );

  return createdRows[0];
};

const getConversationMessages = async (conversationId) => {
  const [messages] = await db.query(
    `SELECT m.id, m.conversation_id, m.sender_id, m.sender_role, m.message, m.is_read, m.created_at,
            u.full_name AS sender_name, u.email AS sender_email
     FROM chat_messages m
     LEFT JOIN users u ON u.id = m.sender_id
     WHERE m.conversation_id = ?
     ORDER BY m.created_at ASC, m.id ASC`,
    [conversationId]
  );

  return messages;
};

export const getMyChat = async (req, res) => {
  try {
    const conversation = await getOrCreateConversation(req.user.id);

    await db.query(
      "UPDATE chat_messages SET is_read = 1 WHERE conversation_id = ? AND sender_role = 'admin'",
      [conversation.id]
    );

    const messages = await getConversationMessages(conversation.id);

    res.json({
      success: true,
      message: "Lấy hội thoại thành công",
      data: {
        conversation,
        messages
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy hội thoại"
    });
  }
};

export const sendMyMessage = async (req, res) => {
  try {
    const message = req.body.message?.trim();

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập nội dung tin nhắn"
      });
    }

    const conversation = await getOrCreateConversation(req.user.id);
    const [adminReplyRows] = await db.query(
      "SELECT COUNT(*) AS total FROM chat_messages WHERE conversation_id = ? AND sender_role = 'admin'",
      [conversation.id]
    );
    const shouldAutoReply = Number(adminReplyRows[0]?.total || 0) === 0;

    const [result] = await db.query(
      `INSERT INTO chat_messages (conversation_id, sender_id, sender_role, message)
       VALUES (?, ?, 'user', ?)`,
      [conversation.id, req.user.id, message]
    );

    if (shouldAutoReply) {
      const [admins] = await db.query(
        "SELECT id FROM users WHERE role = 'admin' ORDER BY id ASC LIMIT 1"
      );

      if (admins.length > 0) {
        await db.query(
          `INSERT INTO chat_messages (conversation_id, sender_id, sender_role, message)
           VALUES (?, ?, 'admin', ?)`,
          [conversation.id, admins[0].id, SHORT_CHATBOX_AUTO_REPLY_MESSAGE]
        );
      }
    }

    await db.query(
      "UPDATE chat_conversations SET status = 'open', last_message_at = CURRENT_TIMESTAMP WHERE id = ?",
      [conversation.id]
    );

    const [rows] = await db.query(
      `SELECT m.id, m.conversation_id, m.sender_id, m.sender_role, m.message, m.is_read, m.created_at,
              u.full_name AS sender_name, u.email AS sender_email
       FROM chat_messages m
       LEFT JOIN users u ON u.id = m.sender_id
       WHERE m.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Gửi tin nhắn thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi gửi tin nhắn"
    });
  }
};

export const getAdminChatConversations = async (req, res) => {
  try {
    await ensureChatTables();

    const [rows] = await db.query(
      `SELECT c.id, c.user_id, c.status, c.last_message_at, c.created_at, c.updated_at,
              u.full_name, u.email, u.phone,
              last_msg.message AS last_message,
              last_msg.sender_role AS last_sender_role,
              COALESCE(unread.unread_count, 0) AS unread_count
       FROM chat_conversations c
       INNER JOIN users u ON u.id = c.user_id
       LEFT JOIN chat_messages last_msg ON last_msg.id = (
         SELECT m.id
         FROM chat_messages m
         WHERE m.conversation_id = c.id
         ORDER BY m.created_at DESC, m.id DESC
         LIMIT 1
       )
       LEFT JOIN (
         SELECT conversation_id, COUNT(*) AS unread_count
         FROM chat_messages
         WHERE sender_role = 'user' AND is_read = 0
         GROUP BY conversation_id
       ) unread ON unread.conversation_id = c.id
       ORDER BY c.last_message_at DESC, c.id DESC`
    );

    res.json({
      success: true,
      message: "Lấy danh sách chat thành công",
      data: rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách chat"
    });
  }
};

export const getAdminChatMessages = async (req, res) => {
  try {
    await ensureChatTables();

    const [conversations] = await db.query(
      `SELECT c.*, u.full_name, u.email, u.phone
       FROM chat_conversations c
       INNER JOIN users u ON u.id = c.user_id
       WHERE c.id = ?`,
      [req.params.id]
    );

    if (conversations.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy hội thoại"
      });
    }

    await db.query(
      "UPDATE chat_messages SET is_read = 1 WHERE conversation_id = ? AND sender_role = 'user'",
      [req.params.id]
    );

    const messages = await getConversationMessages(req.params.id);

    res.json({
      success: true,
      message: "Lấy tin nhắn thành công",
      data: {
        conversation: conversations[0],
        messages
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy tin nhắn"
    });
  }
};

export const sendAdminChatMessage = async (req, res) => {
  try {
    await ensureChatTables();

    const message = req.body.message?.trim();

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập nội dung tin nhắn"
      });
    }

    const [conversations] = await db.query(
      "SELECT id FROM chat_conversations WHERE id = ?",
      [req.params.id]
    );

    if (conversations.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy hội thoại"
      });
    }

    const [result] = await db.query(
      `INSERT INTO chat_messages (conversation_id, sender_id, sender_role, message)
       VALUES (?, ?, 'admin', ?)`,
      [req.params.id, req.user.id, message]
    );

    await db.query(
      "UPDATE chat_conversations SET status = 'open', last_message_at = CURRENT_TIMESTAMP WHERE id = ?",
      [req.params.id]
    );

    const [rows] = await db.query(
      `SELECT m.id, m.conversation_id, m.sender_id, m.sender_role, m.message, m.is_read, m.created_at,
              u.full_name AS sender_name, u.email AS sender_email
       FROM chat_messages m
       LEFT JOIN users u ON u.id = m.sender_id
       WHERE m.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Gửi phản hồi thành công",
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server khi gửi phản hồi"
    });
  }
};
