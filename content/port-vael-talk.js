const WREN_IN = { name: 'Wren', proper: true, portrait: 'portrait-wren.png', role: 'The keeper’s daughter', text: 'A girl of sixteen or so in an oilskin coat too big for her, soot on her cheek and a boathook in her fists. She has not slept, by the look of her.', greet: ['“Da’s asleep. Or pretending.”', '“Mind the stair. It’s greasy with oil.”', '“The fog’s worse tonight.”'] };
// Port Vael: what people say. Topics you can ask about, and each person's conversation.
// Node fields: say (a line; null on the hub means their rotating greeting), do (effects on arrival),
// replies [{ text, if, do, go, check: { a, bonus, full, cost, fail }, once, end }], only (hide the standard replies).
// Conditions: att, attBelow, knows, has, lacks, flag, noflag, night, visited, lit, unlit, filled, empty, any.
// Effects: att, learn, flag, take, give, silver, event, hand, unblock, move, set, unlock, feed, heal, end.
// Every node also offers: Ask about each known topic the person has an answer for, Buy, services from skills, Leave.
LF.MODULE.topics = {
  'gull-head': { name: 'Gull Head Light', text: 'The lighthouse on the headland. It has been dark for nine nights.' },
  brannick: { name: 'Brannick', text: 'The keeper of Gull Head Light. The letter in your pack is addressed to him.' },
  guild: { name: 'the Harbour Guild', text: 'They own the quay and pay for the Light’s oil. Or they did.' },
  hesketh: { name: 'Hesketh Vane', text: 'Harbourmaster of Port Vael. The H on the Guild’s letters.' },
  fogborn: { name: 'the fogborn', text: 'People who walk out of the fog with no past. Like you.' },
  wren: { name: 'Wren', text: 'Brannick’s daughter. She took supplies up to the Light and did not come back.' },
  teeth: { name: 'the Teeth', text: 'The reef below Gull Head. Every ship in the Salt Isles steers by the Light to miss it.' },
  salvage: { name: 'salvage rights', text: 'Whatever washes up from a wreck belongs to whoever holds the shore. On Gull Head, that is the Guild.' }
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
      wren: 'a-wren',
      teeth: 'a-teeth',
      salvage: 'a-salvage'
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
      'a-teeth': { say: '“The Teeth have had my brother and two of my boats. With the Light out, they’ll have more before spring.”' },
      'a-salvage': { say: '“Salvage.” She spits. “Every wreck on the Head pays the Guild. Don’t tell me that’s not why nobody’s been sent up.”' },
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
      'gull-head': [{ if: { flag: 'light-lit' }, go: 'a-light-lit' }, { go: 'a-light-dark' }],
      teeth: 'a-teeth',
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
          { text: 'Offer him the rum.', if: { has: 'rum', noflag: 'pell-rum' }, go: 'rum', once: true },
          { text: 'There’s a Guild gate on the cliff path. Do you have the key?', if: { flag: 'seen-gate', lacks: 'keys', locked: 'gate' }, go: 'gate' }
        ]
      },
      gate: {
        say: '“The gate.” His hand goes to the ring of keys on his belt hook, then away again. “The Guild put that up the morning after the Light went dark. I’m to let nobody through. Not that anyone’s asked.”',
        only: true,
        replies: [
          { text: 'Lend me the key. Nobody needs to know.', if: { any: [{ att: 2 }, { flag: 'pell-boat' }] }, go: 'keys-yes' },
          { text: 'Lend me the key. Nobody needs to know.', if: { attBelow: 2, noflag: 'pell-boat' }, go: 'keys-no' },
          { text: 'Never mind.', go: 'hub' }
        ]
      },
      'keys-yes': {
        say: 'He looks at you for a long moment, then unhooks the ring and drops it in your hand. “Brass one. If anybody asks, you took them while I was asleep. Which I often am.”',
        do: { hand: 'keys', flag: 'pell-keys', event: 'Pell lent you the Guild’s gate key', weight: 1 }
      },
      'keys-no': {
        say: '“More than my job’s worth.” He folds his arms over the keys. “I don’t know you. And the Guild knows where I sleep.”',
        do: { att: 0 }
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
      'a-light-dark': { say: '“The Light? Dark, isn’t it. I’ve noticed. Everyone’s noticed. Nobody’s been told to do anything about it.”' },
      'a-light-lit': { say: '“It’s burning again! Saw it come on from right here.” He grins, then remembers himself. “I didn’t see who lit it, mind. I was asleep.”' },
      'a-teeth': { say: '“The Teeth? Ships pay a pilot to take them past. Or they did, when the Light was lit. Now they pay twice.”' },
      'a-brannick': { say: '“Old Brannick comes down for supplies regular as tides. Or did. His girl’s been doing the climbing lately.”', do: { learn: ['wren'] } },
      'a-guild': { say: '“The Guild pays the watch. So the watch watches what the Guild says to.” He seems pleased with how that came out.' },
      'a-hesketh': { say: '“The Harbourmaster signs my pay. I don’t ask him questions. Nobody asks him questions.”' },
      'a-fogborn': { say: '“The Guild keeps a list of fogborn. Names, where they turned up.” He squints at you. “I didn’t write you down. Yet.”' },
      'a-wren': { say: '“Wren went up the cliff stair with a basket, eight, nine days back. I watched her go. I didn’t watch her come down.” He frowns at the thought.' }
    }
  },

  // ---------------- Wren, the keeper's daughter (behind the door, then inside) ----------------
  wren: {
    bye: '“Go carefully, then.”',
    asks: {
      'gull-head': [{ if: { flag: 'light-lit' }, go: 'w-light-lit' }, { go: 'w-light' }],
      brannick: [{ if: { flag: 'door-open' }, go: 'w-brannick-in' }, { go: 'w-brannick' }],
      guild: 'w-guild',
      hesketh: 'w-hesketh',
      fogborn: 'w-fogborn',
      wren: [{ if: { flag: 'door-open' }, go: 'w-wren-in' }, { go: 'w-wren' }],
      teeth: 'w-teeth',
      salvage: 'w-salvage'
    },
    nodes: {
      first: {
        say: '“Go away. The Light’s closed.” A girl’s voice, hoarse and fierce. “Tell the Harbourmaster we’re not dead yet, and the next one through this door gets the boathook.”',
        replies: [
          { text: 'I’m not from the Guild.', if: { noflag: 'door-open' }, go: 'not-guild', once: true }
        ]
      },
      hub: {
        say: null,
        replies: [
          // At the door
          { text: 'I’m not from the Guild.', if: { noflag: 'door-open' }, go: 'not-guild', once: true },
          { text: 'Who’s in there with you?', if: { noflag: 'door-open' }, go: 'who', once: true },
          { text: 'I have a letter for Keeper Brannick.', if: { has: 'letter', noflag: 'door-open' }, go: 'letter-ask' },
          { text: 'Hold the opened letter up to the slot.', if: { has: 'letter-open', noflag: 'door-open' }, go: 'shown' },
          { text: 'Ma Teague sent me.', if: { flag: 'teague-wren', noflag: 'door-open' }, go: 'teague' },
          { text: 'Pass some food through the slot.', if: { has: 'food', noflag: ['door-open', 'wren-fed'] }, go: 'fed' },
          { text: 'Will you open the door now?', if: { flag: 'wren-fed', noflag: 'door-open' }, go: 'fed-open' },
          { text: 'Let me in. I want to help.', if: { noflag: 'door-open' }, once: true,
            check: { a: 'heart', label: 'Heart, to make her trust you', full: 'heart-yes', cost: 'heart-cost', fail: 'heart-no' } },
          // Inside
          { text: 'What happened here?', if: { flag: 'door-open', noflag: 'brannick-story' }, go: 'what-in' },
          { text: 'How do we light the lamp?', if: { flag: 'door-open', noflag: 'light-lit' }, go: 'how' },
          { text: 'Here. Eat something.', if: { flag: 'door-open', has: 'food', noflag: 'wren-fed' }, go: 'fed-in' },
          { text: 'It’s lit.', if: { flag: 'light-lit' }, go: 'thanks', once: true }
        ]
      },
      'not-guild': { say: '“That’s what the last ones said.” A pause. “Right up until they took an axe to the oil.”', do: { learn: ['guild'] } },
      who: { say: '“My da. The keeper.” She stops herself. “And me. That’s all you need to know.”', do: { learn: ['brannick'] } },
      'letter-ask': {
        say: '“From who?” A pause. “Push it through the slot. Slowly.”', only: true,
        replies: [
          { text: 'Push the letter through the slot.', do: { take: 'letter' }, go: 'letter-in' },
          { text: 'Keep it, for now.', go: 'hub' }
        ]
      },
      'letter-in': {
        say: 'Fingers take it. Wax cracks, and there is a long silence. “It’s Vane’s hand. He wrote it down. He actually wrote it down.” Bolts begin to scrape. “And you carried it all this way and never opened it? Then you’re honest or a fool. Get in, quick, before the fog does.”',
        do: { unblock: 'x-gull-keep', move: { id: 'wren', to: 'light-keep', hot: { x: 95, y: 16, w: 14, h: 42 } }, set: { wren: WREN_IN }, flag: ['door-open', 'gave-letter'], learn: ['wren', 'hesketh'], event: 'Wren opened the lighthouse door', weight: 1, end: true }
      },
      shown: {
        say: 'An eye at the slot, moving along the lines. “No more oil after the ninth.” Her breath catches. “So it’s true. In his own hand.” The bolts scrape back. “Come in. Quick, before the fog does.”',
        do: { unblock: 'x-gull-keep', move: { id: 'wren', to: 'light-keep', hot: { x: 95, y: 16, w: 14, h: 42 } }, set: { wren: WREN_IN }, flag: 'door-open', learn: ['wren'], event: 'Wren opened the lighthouse door', weight: 1, end: true }
      },
      teague: {
        say: '“Ma Teague?” The fierce voice cracks. “She got my note. She kept her word.” Bolts scrape. “Come in, then. Mind the stair, and mind my da. He bites.”',
        do: { unblock: 'x-gull-keep', move: { id: 'wren', to: 'light-keep', hot: { x: 95, y: 16, w: 14, h: 42 } }, set: { wren: WREN_IN }, flag: 'door-open', learn: ['wren'], event: 'Wren opened the lighthouse door', weight: 1, end: true }
      },
      fed: {
        say: 'A hand snatches it through the slot. Then silence, and the sound of someone trying very hard not to eat too fast. “...Thank you. We finished the last biscuit three days ago.”',
        do: { take: 'food', flag: 'wren-fed', att: 2 }
      },
      'fed-open': {
        say: 'A long breath behind the door. “Nobody who means us harm feeds us first.” The bolts scrape back one by one.',
        do: { unblock: 'x-gull-keep', move: { id: 'wren', to: 'light-keep', hot: { x: 95, y: 16, w: 14, h: 42 } }, set: { wren: WREN_IN }, flag: 'door-open', learn: ['wren'], event: 'Wren opened the lighthouse door', weight: 1, end: true }
      },
      'heart-yes': {
        say: 'Silence. Then, very quietly: “Da needs help. I can’t carry him and I can’t leave him.” The bolts scrape back.',
        do: { unblock: 'x-gull-keep', move: { id: 'wren', to: 'light-keep', hot: { x: 95, y: 16, w: 14, h: 42 } }, set: { wren: WREN_IN }, flag: 'door-open', learn: ['wren'], event: 'Wren opened the lighthouse door', weight: 1, end: true }
      },
      'heart-cost': {
        say: '“One wrong move and you go off the cliff. I mean it.” The bolts scrape back, and the boathook comes out first.',
        do: { unblock: 'x-gull-keep', move: { id: 'wren', to: 'light-keep', hot: { x: 95, y: 16, w: 14, h: 42 } }, set: { wren: WREN_IN }, flag: 'door-open', learn: ['wren'], event: 'Wren opened the lighthouse door', weight: 1, end: true, att: -1 }
      },
      'heart-no': { say: '“That’s what I’d say, if I were them.” Footsteps back away from the door.', do: { att: -1 } },
      'what-in': { say: '“Ask Da. He was awake for it. I was at the bottom of the stair with my hands over my ears.” She grips the boathook tighter.' },
      how: {
        say: '“Oil. Any oil. The great lamp drinks whale or seal or fish, it isn’t fussy. They staved every barrel we had.” She chews her lip. “Da keeps a jar of fish oil in the boat, for the boat lamp. The Gannet’s Child, down at the quay. If the Guild didn’t find that too.” She looks at your lantern. “Or there’s whatever’s in that.”',
        do: { flag: 'wren-hint', learn: ['teeth'] }
      },
      'fed-in': {
        say: 'She takes it without a word and eats standing up, one eye on the door. “...Thank you. We finished the last biscuit three days ago.”',
        do: { take: 'food', flag: 'wren-fed', att: 2 }
      },
      thanks: { say: '“I saw it from the stair. The whole room went gold.” She scrubs at her eyes with a sooty sleeve. “Don’t tell Da I cried.”', do: { att: 1 } },
      'w-light': { say: '“Nine nights dark. I go up every evening and look at it. I can’t do anything else.”' },
      'w-light-lit': { say: '“Listen to it.” The lamp’s roar comes faintly down the stair. “That’s the best sound in the world.”' },
      'w-brannick': { say: '“He’s hurt. That’s all you get through a door.”' },
      'w-brannick-in': { say: '“He won’t say how bad the leg is. That means it’s bad.” She glances at the bed. “He’s kept the Light twenty years. Never missed a night. This is killing him worse than the stair did.”' },
      'w-guild': { say: '“The Guild paid for the oil, and the oil stopped coming. Then they came to make sure.”' },
      'w-hesketh': { say: '“The Harbourmaster. He used to bring Da a bottle every midwinter. This year he sent axes.”' },
      'w-fogborn': { say: '“You walked out of the fog?” A pause. “Then you’d know better than anyone what it’s like out there without a light.”' },
      'w-wren': { say: '“Wren. Just Wren.”' },
      'w-wren-in': { say: '“I’m Wren. I bring the supplies up. Brought.” She looks at the barrels. “I was going to go down for help, but I couldn’t leave him.”' },
      'w-teeth': { say: '“The Teeth eat a ship every winter even with the Light lit. Da counts the bells in the fog. He says the Teeth can hear them too.”' },
      'w-salvage': { say: '“Whatever washes up on the Head, the Guild takes. Da always said that’s why they never paid for a second lamp.”' }
    }
  },

  // ---------------- Keeper Brannick ----------------
  brannick: {
    bye: '“Mind the stair. I didn’t.”',
    asks: {
      'gull-head': [{ if: { flag: 'light-lit' }, go: 'b-light-lit' }, { go: 'b-light' }],
      brannick: 'b-brannick',
      guild: 'b-guild',
      hesketh: [{ if: { flag: 'brannick-story' }, go: 'b-hesketh' }, { go: 'b-hesketh-guarded' }],
      fogborn: 'b-fogborn',
      wren: 'b-wren',
      teeth: 'b-teeth',
      salvage: 'b-salvage'
    },
    nodes: {
      first: {
        say: '“If Vane sent you to finish the job, you’ll have to come closer. I can’t get up.” He lifts a fist like a ham, and winces.',
        replies: [
          { text: 'Nobody sent me. Wren let me in.', go: 'intro', once: true }
        ]
      },
      intro: { say: '“Did she.” He looks past you at his daughter, and some of the iron goes out of him. “Then sit down. You’re dripping on my floor.”', do: { att: 1 } },
      hub: {
        say: null,
        replies: [
          { text: 'Who did this to you?', if: { noflag: 'brannick-story' }, go: 'story' },
          { text: 'Why would the Guild want the Light dark?', if: { flag: 'brannick-story' }, go: 'why', once: true },
          { text: 'This letter is addressed to you.', if: { has: 'letter' }, go: 'give-letter' },
          { text: 'Show him the opened letter.', if: { has: 'letter-open', noflag: 'brannick-letter' }, go: 'show-letter' },
          { text: 'Show him the scrap of oilcloth.', if: { has: 'coat-scrap', noflag: 'brannick-scrap' }, go: 'scrap' },
          { text: 'How do I light the great lamp?', if: { noflag: 'light-lit' }, go: 'how' },
          { text: 'Is there anything for cuts and bruises?', if: { harm: 1 }, go: 'salve', once: true },
          { text: 'Let me look at that leg.', once: true,
            check: { a: 'wits', label: 'Wits, to set the splint right', full: 'leg-good', cost: 'leg-ok', fail: 'leg-bad' } },
          { text: 'The Light is burning.', if: { flag: 'light-lit' }, go: 'lit', once: true }
        ]
      },
      story: {
        say: '“Three of them, by boat, the night of the ninth. Guild oilskins, all of them, and their faces wrapped up.” He stares at the barrels. “They staved the oil while I watched. When I went for the big one, he put me down the stair.” He taps the splint. “I got a piece of his coat, going down. Small comfort.”',
        do: { flag: 'brannick-story', learn: ['guild', 'teeth'], event: 'Heard how the Light was put out', weight: 1 }
      },
      why: {
        say: '“The Teeth.” He says it like a name. “A ship goes onto them every winter, Light or no Light. Without the Light, one a week. And every cask that washes up on Gull Head belongs to whoever holds the salvage rights.” A thin smile. “Guess who holds them.”',
        do: { learn: ['salvage', 'hesketh'] }
      },
      'give-letter': {
        say: '“Vane’s anchor.” He breaks the seal with his thumb and reads. His face goes slowly dark red. “Let the light go out, he says. Speak of this to no one.” He folds it with great care and tucks it under his pillow. “He signed it. The fool signed it.”',
        do: { take: 'letter', flag: ['brannick-letter', 'gave-letter'], learn: ['hesketh'], att: 1 }
      },
      'show-letter': {
        say: 'He reads it twice. “That isn’t a letter. That’s a rope for Hesketh Vane’s neck.” He holds out his hand.', only: true,
        replies: [
          { text: 'Give it to him.', do: { take: 'letter-open', flag: 'brannick-letter', att: 1 }, go: 'kept' },
          { text: 'I’ll keep it safe myself.', go: 'not-kept' }
        ]
      },
      kept: { say: '“Under the pillow, with my knife.” He pats it. “Let him come for it.”' },
      'not-kept': { say: '“Then keep it safe. Better than I kept my oil.”' },
      scrap: {
        say: 'He snatches it. “That’s the one. Off the big one’s sleeve, and there’s the Guild’s own button on it.” He turns it over in his fingers. “Somebody in Port Vael has a coat with a hole in it.”',
        do: { take: 'coat-scrap', flag: 'brannick-scrap', att: 1 }
      },
      how: {
        say: '“Same as any lamp, only bigger. Fill the tank, then put a flame to the wick.” He nods at the table. “My tinderbox is there. Take it. And mind your eyebrows, she goes up all at once.”',
        do: { flag: 'brannick-how' }
      },
      salve: {
        say: '“Blue tin, by the bed. Keeper’s ointment: goose fat and something that stings like the devil.” He watches you smear it on. “Better?”',
        do: { heal: 3 }
      },
      'leg-good': { say: 'You reset the broom-handle splint and bind it tight. He grunts, then breathes out for what looks like the first time in days. “Huh. You’ve done that before. Somewhere.”', do: { att: 2 } },
      'leg-ok': { say: 'The splint sits straighter, though he swears at you the whole time. “It’ll do.”', do: { att: 1 } },
      'leg-bad': { say: 'He roars, and you let go. “Leave it! Leave it be. Wren’ll do it.”', do: { att: -1 } },
      lit: { say: '“I know. I can feel it in the floor.” He closes his eyes. “Twenty years I’ve felt that. Nine nights without it, and I thought I’d go mad.”', do: { att: 1 } },
      'b-light': { say: '“Twenty years and not one night dark. Until them.”' },
      'b-light-lit': { say: '“She’s burning. Hear her?” He grins through the beard. “Let Vane explain that to the ships.”' },
      'b-brannick': { say: '“Thirty years on the Head, twenty as keeper. My wife kept it before me.” He doesn’t go on.' },
      'b-guild': { say: '“The Guild paid for the oil, fair and square, for twenty years. Then a new man came to sit in the Harbourmaster’s chair.”' },
      'b-hesketh': { say: '“Hesketh Vane. Clever, and proud of it. Clever men write things down.” He pats his pillow.' },
      'b-hesketh-guarded': { say: '“The Harbourmaster.” His mouth shuts like a trap. Maybe once he trusts you.' },
      'b-fogborn': { say: '“I’ve seen a few of you walk out of the Drift. You all have the same look. Like you’re listening for a bell.”' },
      'b-wren': { say: '“Best thing I ever made, and braver than is good for her. She barred that door nine nights with a boathook and nothing to eat.”' },
      'b-teeth': { say: '“A reef a mile long, just under the water at high tide. Every ship in the Isles steers by this Light to miss it.”' },
      'b-salvage': { say: '“Whatever comes ashore on the Head belongs to the Guild. Casks, timber, rope.” He looks at you. “Bodies too, I suppose.”' }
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
