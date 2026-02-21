import TelegramBot from 'node-telegram-bot-api'

export class ShopBot {
  constructor(tgSecret, chatMap = {}) {
    this.bot = new TelegramBot(tgSecret, { polling: true });
    this.chatMap = chatMap
  }

  sendMessage (chat, txt) {
    const chatId = this.chatMap[chat]
    try {
      this.bot.sendMessage(chatId, txt);
    } catch (e) {
      console.error(e)
    }
  }
}