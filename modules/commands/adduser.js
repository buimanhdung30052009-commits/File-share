module.exports.config = {
    name: "adduser",
    version: "1.1.0",
    hasPermssion: 2,
    credits: "SkyxManhDung",
    description: "Thêm người dùng vào nhóm bằng link hoặc uid (có thể thêm nhiều)",
    commandCategory: "Admin",
    usages: "[link/uid] [link/uid] ...",
    cooldowns: 5
};
module.exports.run = async function ({ api, event, args, Threads, Users }) {
const { threadID, messageID } = event;
const axios = require('axios')
if(!args[0]) return api.sendMessage('Vui lòng nhập link hoặc id người dùng muốn thêm vào nhóm! Có thể nhập nhiều cách nhau bằng dấu cách.', threadID, messageID);
var { participantIDs, approvalMode, adminIDs } = await api.getThreadInfo(threadID);

for (let link of args) {
    let uidUser;
    if(link.indexOf(".com/") !== -1) {
        try {
            const res = await api.getUID(link);
            uidUser = res;
        } catch (e) {
            api.sendMessage(`Không thể lấy UID từ link: ${link}`, threadID, messageID);
            continue;
        }
    } else {
        uidUser = link;
    }
    
    if (participantIDs.includes(uidUser)) {
        api.sendMessage(`Thành viên ${uidUser} đã có mặt trong nhóm`, threadID, messageID);
        continue;
    }
    
    api.addUserToGroup(uidUser, threadID, (err) => {
        if (err) {
            api.sendMessage(`Không thể thêm thành viên ${uidUser} vào nhóm: ${err.message || 'Lỗi không xác định'}`, threadID, messageID);
        } else if (approvalMode && !adminIDs.some(item => item.id == api.getCurrentUserID())) {
            api.sendMessage(`Đã thêm ${uidUser} vào danh sách phê duyệt`, threadID, messageID);
        } else {
            api.sendMessage(`Thêm thành viên ${uidUser} vào nhóm thành công`, threadID, messageID);
        }
    });
}
}