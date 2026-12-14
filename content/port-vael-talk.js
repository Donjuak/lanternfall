// Port Vael: what people say. Topics you can ask about, and each person's conversation.
// Node fields: say (a line; null on the hub means their rotating greeting), do (effects on arrival),
// replies [{ text, if, do, go, check: { a, bonus, full, cost, fail }, once, end }], only (hide the standard replies).
// Conditions: att, attBelow, knows, has, lacks, flag, noflag, night. Effects: att, learn, flag, take, give, silver, event.
// Every node also offers: Ask about each known topic the person has an answer for, Buy, services from skills, Leave.
LF.MODULE.topics = {
  'gull-head': { name: 'Gull Head Light', text: 'The lighthouse on the headland. It has been dark for nine nights.' },
  brannick: { name: 'Brannick', text: 'The keeper of Gull Head Light. The letter in your pack is addressed to him.' },
  guild: { name: 'the Harbour Guild', text: 'They own the quay and pay for the Light’s oil. Or they did.' },
  hesketh: { name: 'Hesketh Vane', text: 'Harbourmaster of Port Vael. The H on the Guild’s letters.' },
  fogborn: { name: 'the fogborn', text: 'People who walk out of the fog with no past. Like you.' },
  wren: { name: 'Wren', text: 'Brannick’s daughter. She took supplies up to the Light and did not come back.' }
};

LF.MODULE.dialogue = {
  // ---------------- Orsa, the fishmonger ----------------
  orsa: {
    bye: '“Mind the ice on your way past.”',
    asks: {
      'gull-head': 'a-light',
      brannick: [{ if: { att: 1 }, go: 'a-brannick' }, { go: 'a-brannick-guarded' }],
      guild: 'a-guild',
      hesketh: 'a-hesketh',
      fogborn: 'a-fogborn',
      wren: 'a-wren'
    },
    nodes: {
      first: {
        say: '“You’re dripping on my cod.” Her one eye takes you in, boots to collar. “Buying, or hiding from the harbour watch?”',
        replies: [
          { text: 'Buying, if the price is fair.', go: 'wares' },
          { text: 'I walked out of the fog an hour ago.', go: 'fog', once: true },
          { text: 'Neither. Just looking.', go: 'looking' }
        ]
      },
      hub: {
        say: null,
        replies: [
          { text: 'What’s good today?', go: 'wares' },
          { text: 'I walked out of the fog an hour ago.', go: 'fog', once: true },
          { text: 'Show her the sealed letter.', if: { has: 'letter', noflag: 'orsa-seal' }, go: 'seal', once: true },
          { text: 'Show her the opened letter.', if: { has: 'letter-open', noflag: 'orsa-read' }, go: 'read' },
          { text: 'You were rude to me before. Can we start again?', if: { attBelow: 0, noflag: 'orsa-sorry' }, once: true,
            check: { a: 'heart', label: 'Heart, to win her round', full: 'sorry-yes', cost: 'sorry-maybe', fail: 'sorry-no' } }
        ]
      },
      looking: { say: '“Look with your eyes, then. Fish that walk off this stall don’t walk back.”' },
      wares: { say: '“Cod. Same as yesterday, same as tomorrow. Two silver, and I don’t haggle with strangers.”' },
      fog: {
        say: '“Thought so. You’ve the look. Salt-dry and lost.” She almost softens. “Ma Teague at the Anchor feeds your sort. Go and get warm before you fall over.”',
        do: { learn: ['fogborn'], att: 1 }
      },
      seal: {
        say: '“Put that away.” Her voice drops. “That’s the Harbour Guild’s anchor, and the H is the Harbourmaster’s own. Hesketh Vane. Folk who carry his letters don’t stand about in markets showing them off.”',
        do: { learn: ['guild', 'hesketh'], flag: 'orsa-seal' }
      },
      read: {
        say: 'She wipes her hands on her apron and holds one out. “Go on, then.”', only: true,
        replies: [
          { text: 'Let her read it.', if: { att: 0 }, go: 'read-yes' },
          { text: 'Let her read it.', if: { attBelow: 0 }, go: 'read-no' }
        ]
      },
      'read-yes': {
        say: 'She reads it twice, lips moving. “No more oil after the ninth.” The knife stops. “Brannick’s been up on that rock with no oil? He’d never let the Light go out. Not him. Not for twenty years.”',
        do: { learn: ['brannick'], flag: 'orsa-read', att: 1 }
      },
      'read-no': { say: '“I don’t read other folks’ letters for strangers.” She turns back to her fish.' },
      'sorry-yes': { say: '“Hm.” A long look. “Fair enough. The rain makes us all sour.”', do: { att: 2, flag: 'orsa-sorry' } },
      'sorry-maybe': { say: '“Words are cheap. Buy a fish and we’ll see.”', do: { flag: 'orsa-sorry' } },
      'sorry-no': { say: '“Start again somewhere else.”', do: { att: -1, flag: 'orsa-sorry' } },
      cold: {
        say: '“I’ve nothing to sell you and less to say.” She doesn’t look up.',
        only: true,
        replies: [
          { text: 'I’m sorry for the trouble I caused.', once: true,
            check: { a: 'heart', bonus: -1, label: 'Heart, to mend things', full: 'sorry-yes', cost: 'sorry-maybe', fail: 'sorry-no' } }
        ]
      },
      'a-light': { say: '“Nine nights dark. Ships steer wide, and the fog creeps closer every night it stays out. That’s not weather. That’s the Drift, looking for a way in.”' },
      'a-brannick': { say: '“Brannick keeps the Light. Two cod off me every Sunday for twenty years, rain or worse. He hasn’t been down in a fortnight. I told the watch. The watch told me to mind my stall.”', do: { learn: ['brannick'] } },
      'a-brannick-guarded': { say: '“Why d’you want to know?” She keeps gutting. “Ask somebody who likes you.”' },
      'a-guild': { say: '“The Harbour Guild owns the quay, the scales and half the town. They pay for the Light’s oil. They take their cut of every fish I sell, too.”' },
      'a-hesketh': { say: '“Hesketh Vane. Harbourmaster. Smiles like a gutting knife, and he never pays for his fish.”' },
      'a-fogborn': { say: '“You’re not the first. Teague says three this month. Every night the Light stays dark, the fog gives up somebody new.”' },
      'a-wren': { say: '“The keeper’s girl? Sharp as a hook. If she’s up there and not come down, she’s got a reason, or someone’s given her one.”' }
    }
  },

  // ---------------- Pell, the harbour watchman ----------------
  pell: {
    bye: '“Mm. Mind the edge. It’s slippy.”',
    asks: {
      'gull-head': 'a-light',
      brannick: 'a-brannick',
      guild: 'a-guild',
      hesketh: 'a-hesketh',
      fogborn: 'a-fogborn',
      wren: 'a-wren'
    },
    nodes: {
      first: {
        say: '“Evening. Or night. Whichever.” He tugs his collar against the rain. “Harbour watch. That’s me. All of it, tonight.”',
        replies: [
          { text: 'Quiet night?', go: 'quiet' },
          { text: 'Why hasn’t anyone gone up to Gull Head?', if: { knows: 'gull-head' }, go: 'orders' }
        ]
      },
      hub: {
        say: null,
        replies: [
          { text: 'Quiet night?', go: 'quiet' },
          { text: 'Why hasn’t anyone gone up to Gull Head?', if: { knows: 'gull-head' }, go: 'orders' },
          { text: 'Offer him the rum.', if: { has: 'rum', noflag: 'pell-rum' }, go: 'rum', once: true }
        ]
      },
      quiet: { say: '“Every night’s quiet on the quay. Nothing ever happens. That’s the best thing about the job.”' },
      orders: {
        say: '“Orders.” He shrugs deeper into his coat. “Harbourmaster’s office says nobody climbs to the Light. Keeper’s business, they said. Not ours.”',
        do: { learn: ['hesketh'] },
        replies: [
          { text: 'Doesn’t that seem strange to you?', once: true,
            check: { a: 'heart', label: 'Heart, to get him talking', full: 'boat', cost: 'boat-cost', fail: 'shrug' } },
          { text: 'Who gave the order, exactly?', once: true,
            check: { a: 'wits', label: 'Wits, to catch what he isn’t saying', full: 'who', cost: 'who', fail: 'shrug' } }
        ]
      },
      boat: {
        say: '“...Aye. It does.” He glances along the quay. “Between us? A Guild boat went out to the Head the night it went dark. Came back after midnight with no lantern lit. I wrote it in the log. Next morning the page was gone.”',
        do: { flag: 'pell-boat', att: 1 }
      },
      'boat-cost': {
        say: '“I saw a Guild boat go out to the Head, the night it went dark. That’s all. And you never heard it from me, right? Right?” He is wide awake now, and not happy about it.',
        do: { flag: 'pell-boat', event: 'Got Pell talking about the Guild boat', weight: 1 }
      },
      who: { say: '“A clerk brought it down. Vane’s seal on it, though.” He realises he has said too much and yawns, loudly.', do: { learn: ['guild'] } },
      shrug: { say: '“Not my job to think. I watch. Watching’s hard enough.” His eyes are already closing.', do: { att: -1 } },
      rum: { say: 'Pell’s eyes light up. He takes a long pull and hands the bottle back, lighter. “You’re all right, you are.”', do: { take: 'rum', att: 2, flag: 'pell-rum' } },
      cold: {
        say: '“I’m on duty. Move along.” His hand rests on his truncheon.',
        only: true,
        replies: [{ text: 'I meant no harm.', once: true, check: { a: 'heart', label: 'Heart, to calm him', full: 'calm', cost: 'calm', fail: 'shrug' } }]
      },
      calm: { say: '“...Fine. Just don’t do it again.”', do: { att: 2 } },
      'a-light': { say: '“The Light? Dark, isn’t it. I’ve noticed. Everyone’s noticed. Nobody’s been told to do anything about it.”' },
      'a-brannick': { say: '“Old Brannick comes down for supplies regular as tides. Or did. His girl’s been doing the climbing lately.”', do: { learn: ['wren'] } },
      'a-guild': { say: '“The Guild pays the watch. So the watch watches what the Guild says to.” He seems pleased with how that came out.' },
      'a-hesketh': { say: '“The Harbourmaster signs my pay. I don’t ask him questions. Nobody asks him questions.”' },
      'a-fogborn': { say: '“The Guild keeps a list of fogborn. Names, where they turned up.” He squints at you. “I didn’t write you down. Yet.”' },
      'a-wren': { say: '“Wren went up the cliff stair with a basket, eight, nine days back. I watched her go. I didn’t watch her come down.” He frowns at the thought.' }
    }
  },

  // ---------------- Ma Teague, keeper of the Drowned Anchor ----------------
  teague: {
    bye: '“Don’t be a stranger, love. Well. Any stranger than you are.”',
    asks: {
      'gull-head': 'a-light',
      brannick: 'a-brannick',
      guild: 'a-guild',
      hesketh: 'a-hesketh',
      fogborn: 'a-fogborn',
      wren: [{ if: { att: 2 }, go: 'a-wren' }, { go: 'a-wren-guarded' }]
    },
    nodes: {
      first: {
        say: '“Oh, look at you, half drowned.” She waves you towards the fire with her rag. “Sit, dry off. What can I get you?”',
        replies: [
          { text: 'I walked out of the fog an hour ago.', go: 'fog', once: true },
          { text: 'What’s the news in Port Vael?', go: 'news' }
        ]
      },
      hub: {
        say: null,
        replies: [
          { text: 'I walked out of the fog an hour ago.', go: 'fog', once: true },
          { text: 'What’s the news in Port Vael?', go: 'news' },
          { text: 'Show her the opened letter.', if: { has: 'letter-open', noflag: 'teague-read' }, go: 'read' },
          { text: 'Can I help out, for a meal?', if: { noflag: 'teague-work' }, once: true,
            check: { a: 'might', label: 'Might, to haul barrels from the cellar', full: 'work-good', cost: 'work-ok', fail: 'work-bad' } }
        ]
      },
      fog: {
        say: '“Oh, you poor duck. You’re the third this month.” She is already ladling. “First bowl’s on the house for fogborn. Rule of the house.”',
        do: { learn: ['fogborn'], give: 'fish-stew', att: 1 }
      },
      news: {
        say: '“Guild men in here every night, drinking on the Harbourmaster’s slate. Celebrating something, and nobody will tell me what.” She polishes harder. “And the Light’s still out.”',
        do: { learn: ['guild', 'hesketh'] }
      },
      read: {
        say: 'She reads it twice, and goes pale under the freckles. “That’s Hesketh’s hand. I’d know it off his slate.” She folds it and presses it back into your palm. “You keep that hidden, love. Men have gone in the harbour for less.”',
        do: { learn: ['hesketh', 'brannick'], flag: 'teague-read', att: 1 }
      },
      'work-good': { say: '“Well! Strong as an ox.” Six barrels later she slides you a bowl and a silver besides.', do: { give: 'fish-stew', silver: 1, att: 1, flag: 'teague-work' } },
      'work-ok': { say: '“You dropped one, but it didn’t burst.” She gives you a bowl, and a look.', do: { give: 'fish-stew', flag: 'teague-work' } },
      'work-bad': { say: 'A barrel gets away from you on the cellar stairs. “Out of my cellar before you kill us both.”', do: { att: -1, flag: 'teague-work' } },
      cold: {
        say: '“I don’t serve trouble.” Her arms are folded. “Say your piece and go.”',
        only: true,
        replies: [{ text: 'I’m sorry. Let me make it right.', once: true, check: { a: 'heart', label: 'Heart, to soften her', full: 'mend', cost: 'mend', fail: 'mend-no' } }]
      },
      mend: { say: '“Hmph. Sit in the corner where I can see you.”', do: { att: 2 } },
      'mend-no': { say: '“The door’s behind you.”' },
      'a-light': { say: '“When the Light’s lit I can see it from that window. Nine nights now there’s only fog looking back.”' },
      'a-brannick': { say: '“Brannick? Gruff old stick, soft as butter underneath. He has a girl, Wren. She took his supplies up a week back. Neither of them’s been in since.”', do: { learn: ['wren'] } },
      'a-guild': { say: '“The Guild’s good for business when they pay their slate. Lately they don’t, and they drink twice as much.”' },
      'a-hesketh': { say: '“Hesketh Vane sits in that corner every night with his back to the wall. A man who sits like that has made enemies, or plans to.”' },
      'a-fogborn': { say: '“Fogborn remember nothing at first. It comes back in pieces, they say.” She pats your hand. “Mind which pieces you trust.”' },
      'a-wren': { say: '“Wren slipped me a note the day she went up. ‘If I’m not down in three days, tell no Guild man.’ It’s been nine.” She looks at the window. “You go carefully, if you go.”', do: { flag: 'teague-wren' } },
      'a-wren-guarded': { say: '“Wren’s a good girl.” Her mouth closes on whatever else she knows. Maybe when she trusts you more.' }
    }
  }
};
