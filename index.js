const fs = require("fs");
const { errorDiagnostics } = require("./errorDiagnostics.js");
const {
  Client,
  GatewayIntentBits,
  Partials,
  ApplicationCommandType,
  ApplicationCommandOptionType,
  Collection,
  ModalBuilder,
  TextInputBuilder,
  ActionRowBuilder,
  TextInputStyle,
  MessageFlags,
} = require("discord.js");
require("dotenv").config();
const allowedUsersPath = "data/allowedUsers.json";
//必要なモジュールを読み込む

//コマンドの設定
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildMessageTyping,
    GatewayIntentBits.GuildMembers,
  ],
  partials: [Partials.Channel], // 追加
});

// @ts-expect-error
client.commands = new Collection(); //新しいインスタンスを作成します

// allowedUsers.jsonが存在しない場合は作成
if (!fs.existsSync("data")) {
  fs.mkdirSync("data"); // dataフォルダを作成
}

if (!fs.existsSync(allowedUsersPath)) {
  const initialData = { allowed_users: [], admin_users: [] }; // 初期データ
  fs.writeFileSync(
    allowedUsersPath,
    JSON.stringify(initialData, null, 4),
    "utf8",
  );
  console.log("allowedUsers.jsonを作成しました。");
}

const allowedUsersData = JSON.parse(fs.readFileSync(allowedUsersPath, "utf8"));
const allowedUsers = allowedUsersData.admin_users;
if (allowedUsers == null) {
  console.error("admin_usersがallowedUsers.jsonに存在しません。追加します。");
  allowedUsersData.admin_users = [];
  fs.writeFileSync(
    allowedUsersPath,
    JSON.stringify(allowedUsersData, null, 4),
    "utf8",
  );
  console.log("admin_usersをallowedUsers.jsonに追加しました。");
}

//コマンドファイルを読み込む
const commandFiles = fs
  .readdirSync("./commands")
  .filter((file) => file.endsWith(".js"));

//コマンドファイルを読み込んでコレクションに追加
for (const file of commandFiles) {
  const command = require(`./commands/${file}`); //同じ階層にあるcommandフォルダの中にあるjsファイルを取得
  // @ts-expect-error
  client.commands.set(command.data.name, command);
}

client.once("ready", () => {
  //ここにボットが起動した際のコードを書く(一度のみ実行)
  console.log("起動完了"); //黒い画面(コンソール)に「起動完了」と表示させる
});

client.on("interactionCreate", async (interaction) => {
  //メッセージを受け取ったら
  if (!interaction.isCommand()) return; //コマンド以外は無視
  // @ts-expect-error
  const command = client.commands.get(interaction.commandName);
  if (!command) return;
  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(
      "コマンド実行時にエラー:",
      command.data.name,
      errorDiagnostics(error),
    );
    const message = {
      content: "コマンド実行時にエラーが発生しました",
      flags: MessageFlags.Ephemeral,
    };
    try {
      if (interaction.deferred || interaction.replied) {
        // @ts-expect-error
        await interaction.followUp(message);
      } else {
        // @ts-expect-error
        await interaction.reply(message);
      }
    } catch (replyError) {
      console.error(
        "エラー通知の送信に失敗しました:",
        errorDiagnostics(replyError),
      );
    }
  }
});

client.login(process.env.DISCORD_TOKEN); //ログインする
