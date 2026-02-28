module.exports.config = {
    name: "mymanh",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "SkyxManhDung",
    description: "Xem số mảnh của bạn",
    commandCategory: "System",
    usages: "",
    cooldowns: 5
};

module.exports.run = async function ({ api, event, args, Currencies }) {
    const { threadID, messageID, senderID } = event;

    const userData = await Currencies.getData(senderID);
    const fragments = userData.data?.fragments || 0;

    return api.sendMessage(`🧩 Số mảnh của bạn: ${fragments}\n\n💡 Dùng /shopkey để đổi key!`, threadID, messageID);
};