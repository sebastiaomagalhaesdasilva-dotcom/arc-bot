const { Client, GatewayIntentBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType, SlashCommandBuilder, REST, Routes } = require('discord.js');

const client = new Client({ intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages] });

// ESTOQUE - Você muda aqui quantos tem
let estoque = {
  "Bobcat 22x (Full Attach)": 12,
  "Tempest 22x (Full Attach)": 8,
  "Renegade 22x (Full Attach)": 5,
  "Bandage 100x": 50
};

const ITENS = [
  { nome: "Bobcat", preco: "$15", attach: "Muzzle Brake + Extended Mag + Holo", emoji: "🟢" },
  { nome: "Tempest", preco: "$15", attach: "Suppressor + Grip + Laser", emoji: "🟢" },
  { nome: "Renegade", preco: "$15", attach: "Compensator + Drum Mag + Scope 4x", emoji: "🔫" },
  { nome: "Bandage 100x", preco: "$4", attach: "Pack 100 unidades", emoji: "🩹" }
];

client.once('ready', () => {
  console.log(`✅ Bot Online como ${client.user.tag}`);
  const commands = [
    new SlashCommandBuilder().setName('painel-loja').setDescription('Posta o painel principal de vendas'),
    new SlashCommandBuilder().setName('painel-items').setDescription('Posta o catálogo detalhado com Attach na sala de Items'),
    new SlashCommandBuilder().setName('painel-ticket').setDescription('Posta o botão de atendimento na sala de Ticket'),
    new SlashCommandBuilder().setName('estoque').setDescription('Mostra o estoque ao vivo na sala de Estoque'),
    new SlashCommandBuilder().setName('add-estoque').setDescription('Adiciona estoque').addStringOption(o=>o.setName('item').setDescription('Nome do item').setRequired(true)).addIntegerOption(o=>o.setName('qtd').setDescription('Quantidade').setRequired(true)),
  ].map(c=>c.toJSON());

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
  rest.put(Routes.applicationCommands(client.user.id), { body: commands });
});

client.on('interactionCreate', async interaction => {
  if (interaction.isChatInputCommand()) {
    // PAINEL LOJA - principal
    if (interaction.commandName === 'painel-loja') {
      const embed = new EmbedBuilder().setTitle('🔥 ARC RAIDERS STORE - OFICIAL').setDescription('Bem-vindo à melhor loja!\nEscolha seu item abaixo e abra um ticket.').setColor(0x00FF00);
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ver_items').setLabel('Ver Itens').setStyle(ButtonStyle.Primary).setEmoji('💰'), new ButtonBuilder().setCustomId('create_ticket').setLabel('Comprar - Falar com Vendedor').setStyle(ButtonStyle.Success).setEmoji('🎫'));
      await interaction.reply({ content: 'Painel postado!', ephemeral: true });
      await interaction.channel.send({ embeds: [embed], components: [row] });
    }

    // PAINEL ITEMS - Catálogo detalhado
    if (interaction.commandName === 'painel-items') {
      const embed = new EmbedBuilder()
        .setTitle('💰 CATÁLOGO - ITENS COM ATTACH E PREÇO')
        .setColor(0xFFD700)
        .setDescription(ITENS.map(i => `**${i.emoji} ${i.nome} - ${i.preco}**\n\`Attach:\` ${i.attach}\n`).join('\n'))
        .setFooter({ text: 'Nenhum pode escrever aqui - Apenas visualização | PayPal' });
      await interaction.reply({ content: 'Catálogo postado!', ephemeral: true });
      await interaction.channel.send({ embeds: [embed] });
    }

    // PAINEL TICKET
    if (interaction.commandName === 'painel-ticket') {
      const embed = new EmbedBuilder().setTitle('🎫 PRECISA DE AJUDA? ABRA UM TICKET').setDescription('Clique no botão abaixo para criar um chat privado com nossos vendedores.\n\nAtendimento rápido 24h!').setColor(0x5865F2);
      const row = new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('create_ticket').setLabel('🎫 Abrir Ticket de Compra').setStyle(ButtonStyle.Success));
      await interaction.reply({ content: 'Painel de ticket postado!', ephemeral: true });
      await interaction.channel.send({ embeds: [embed], components: [row] });
    }

    // ESTOQUE
    if (interaction.commandName === 'estoque') {
      let desc = Object.entries(estoque).map(([item, qtd]) => `${qtd > 0 ? '🟢' : '🔴'} **${item}**: ${qtd > 0 ? qtd + ' unidades' : 'ESGOTADO'}`).join('\n');
      const embed = new EmbedBuilder().setTitle('📦 ESTOQUE AO VIVO').setDescription(desc).setColor(0x00FF00).setTimestamp();
      await interaction.reply({ content: 'Estoque postado!', ephemeral: true });
      await interaction.channel.send({ embeds: [embed] });
    }

    if (interaction.commandName === 'add-estoque') {
      const item = interaction.options.getString('item');
      const qtd = interaction.options.getInteger('qtd');
      estoque[item] = (estoque[item] || 0) + qtd;
      await interaction.reply({ content: `✅ Adicionado ${qtd}x em ${item}. Total: ${estoque[item]}`, ephemeral: true });
    }
  }

  // BOTÃO - CRIAR TICKET
  if (interaction.isButton()) {
    if (interaction.customId === 'create_ticket') {
      const channel = await interaction.guild.channels.create({
        name: `ticket-${interaction.user.username}`,
        type: ChannelType.GuildText,
        permissionOverwrites: [
          { id: interaction.guild.id, deny: [PermissionFlagsBits.ViewChannel] },
          { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] },
          { id: client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages] }
        ]
      });
      await interaction.reply({ content: `✅ Ticket criado: ${channel}`, ephemeral: true });
      const embed = new EmbedBuilder().setTitle(`Olá ${interaction.user.username}!`).setDescription('Fale o que você quer comprar.\nUm vendedor vai te atender já já.\n\n**Itens:** Bobcat, Tempest, Renegade, Bandage').setColor(0x00FF00);
      await channel.send({ content: `<@${interaction.user.id}>`, embeds: [embed] });
    }
    if (interaction.customId === 'ver_items') {
      await interaction.reply({ content: 'Vá no canal 💰・items-preços para ver todos os preços com attach!', ephemeral: true });
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
