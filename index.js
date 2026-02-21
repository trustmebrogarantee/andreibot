const { Telegraf } = require('telegraf');
const dotenv = require('dotenv');
dotenv.config();

const bot = new Telegraf(process.env.BOT_TOKEN);

const layers = [
  { 
    name: "Надгруппа 1", 
    chats: [
      { name: 'Магнит', topicId: 16 },
      { name: 'Сбермаркет', topicId: 37 },
      { name: 'Пятёрочка', topicId: 35 },
    ]
  },
];


function getPositiveChatId(chatId) {
  if (typeof chatId === 'number' && chatId < 0) {
    return String(-chatId).slice(3); 
  } else if (typeof chatId === 'string' && chatId.startsWith('-100')) {
    return chatId.slice(4);
  }
  return null;
}

bot.command('navigate', (ctx) => { 
  if (ctx.chat.type !== 'supergroup') {
    return ctx.reply('Эта команда работает только в супергруппах с включенными темами.');
  }

  const keyboard = layers.map((layer, index) => [{
    text: layer.name,
    callback_data: `layer_${index}`,
  }]);

  ctx.reply('Выберите надгруппу:', {
    reply_markup: {
      inline_keyboard: keyboard,
    },
  });
});

bot.action(/layer_(\d+)/, (ctx) => {
  const layerIndex = parseInt(ctx.match[1]);
  const selectedLayer = layers[layerIndex];

  if (!selectedLayer) {
    return ctx.answerCbQuery('Надгруппа не найдена.');
  }

  const positiveChatId = getPositiveChatId(ctx.chat.id);
  if (!positiveChatId) {
    return ctx.answerCbQuery('Навигация по ссылкам работает только в приватных супергруппах.');
  }

  const keyboard = selectedLayer.chats.map(chat => [{
    text: chat.name,
    url: `https://t.me/c/${positiveChatId}/${chat.topicId}`,
  }]);

  ctx.editMessageText('Выберите тему в ' + selectedLayer.name + ':', {
    reply_markup: {
      inline_keyboard: keyboard,
    },
  }).then(() => {
    ctx.answerCbQuery();
  }).catch(err => {
    console.error('Error editing message:', err);
    ctx.answerCbQuery('Ошибка навигации.');
  });
});

bot.launch()
  .then(() => console.log('Bot is running...'))
  .catch(err => console.error('Error launching bot:', err));

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));