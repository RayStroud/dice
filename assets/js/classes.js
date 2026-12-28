class Side {
	constructor(value = '?', weight = 1) {
		this.value = value;
		this.weight = weight;
	}
}
class Die {
	constructor(name = 'name') {
		this.name = name;
		this.sides = [];
		this.roll = null;
		this.count = 0;
		this.kept = false;
		this.history = [];
	}
	newSide() {
		this.sides.push(new Side());
	}
	addSide(side) {
		this.sides.push(side);
	}
	removeSide(side) {
		const index = this.sides.indexOf(side);
		if (index != -1) {this.sides.splice(index, 1)};
	}
	moveSideIndex(from, to) {
		// keep 'to' and 'from' within index range
		let n = this.sides.length;
		to = (to < 0) ? 0 : (to > n) ? n : to;
		from = from < 0 ? 0 : (from > n) ? n : from;
		this.sides.splice(to, 0, this.sides.splice(from, 1)[0]);
	}
	clone() {
		let copy = new Die(this.name);
		this.sides.forEach(function(side) {
			copy.addSide(new Side(side.value, side.weight));
		});
		return copy;
	}
	rollDie() {
		// get sum of all weights
		let sum = 0;
		for (let i=0, n=this.sides.length; i<n; i++) {
			sum += parseInt(this.sides[i].weight);
		}

		// get random number up to sum
		let random = Math.floor(Math.random() * sum);

		// find which weighted side corresponds to roll
		let value = '';
		let min = 0; // min of range that corrresponds to first array item
		for (let i=0, n=this.sides.length; i<n; i++) {
			// max of range that corresponds to current array item
			let max = min + parseInt(this.sides[i].weight);

			// check if random number is in range of weighted array item
			if (random < max) {
				value = this.sides[i].value;
				break;
			}
			// adjust the min for range of next item
			else {
				min = max;
			}
		}
		this.roll = value;
		this.count++;
		this.history.push({count:this.count,roll:this.roll});
	}
	clearHistory() {
		this.count = 0;
		this.history = [];
	}
}
function numericSides(count) {
	let sides = [];
	for (let i = 1; i <= count; i++) {
		sides.push(new Side(i, 1));
	}
	return sides;
}
function cardSides() {
	let ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
	let suits = ['\u2660\uFE0F', '\u2665\uFE0F', '\u2666\uFE0F', '\u2663\uFE0F'];
	let sides = [];
	suits.forEach(function(suit) {
		ranks.forEach(function(rank) {
			sides.push(new Side(rank + suit, 1));
		});
	});
	return sides;
}
const PRESET_DICE = {
	'D2': function() { return [new Side(0, 1), new Side(1, 1)]; },
	'D4': function() { return numericSides(4); },
	'D6': function() { return numericSides(6); },
	'D10': function() { return numericSides(10); },
	'D12': function() { return numericSides(12); },
	'D16': function() { return numericSides(16); },
	'D20': function() { return numericSides(20); },
	'Deck of Cards': cardSides
};
function repeat(array, count) {
	let result = [];
	for (let i = 0; i < count; i++) {
		result = result.concat(array);
	}
	return result;
}
const BOOTY_SYMBOLS = [
	'\u274C',
	'\u{1F6E1}\uFE0F',
	'\u2620\uFE0F',
	'\u{1FA99}',
	'\u{1F30A}',
	'\u{1F5E1}\uFE0F'
];
const SAVED_SETUPS = {
	'Yahtzee': {
		description: 'Five six-sided dice for the classic roll-and-keep game.',
		dice: repeat(['D6'], 5)
	},
	'Poker': {
		description: 'Five decks of cards — roll five cards and keep the best hand.',
		dice: repeat(['Deck of Cards'], 5)
	},
	'Farkle': {
		description: 'Six six-sided dice for chasing scoring combinations.',
		dice: repeat(['D6'], 6)
	},
	'Polyhedral Set': {
		description: 'One each of D4, D6, D10, D12, D16, and D20.',
		dice: ['D4', 'D6', 'D10', 'D12', 'D16', 'D20']
	},
	'Booty Dice': {
		description: 'Six six-sided pirate dice marked with cross, shield, skull, coin, wave, and sword.',
		dice: repeat([{name: 'Booty', values: BOOTY_SYMBOLS}], 6)
	}
};
class Roller {
	constructor() {
		this.dice = [];
		this.count = 0;
		this.history = [];
		this.addD6();
	}
	addPreset(name) {
		let factory = PRESET_DICE[name];
		if (!factory) { return; }
		let die = new Die(name);
		factory().forEach(function(side) { die.addSide(side); });
		this.dice.push(die);
		return die;
	}
	loadSetup(name) {
		let setup = SAVED_SETUPS[name];
		if (!setup) { return false; }
		this.dice = [];
		this.count = 0;
		this.history = [];
		let self = this;
		setup.dice.forEach(function(spec) {
			if (typeof spec === 'string') {
				self.addPreset(spec);
			} else {
				let die = new Die(spec.name);
				spec.values.forEach(function(value) { die.addSide(new Side(value, 1)); });
				self.dice.push(die);
			}
		});
		return true;
	}
	addD2() { return this.addPreset('D2'); }
	addD4() { return this.addPreset('D4'); }
	addD6() { return this.addPreset('D6'); }
	addD10() { return this.addPreset('D10'); }
	addD12() { return this.addPreset('D12'); }
	addD16() { return this.addPreset('D16'); }
	addD20() { return this.addPreset('D20'); }
	newDie() {
		this.dice.push(new Die());
	}
	duplicateDie(die) {
		const index = this.dice.indexOf(die);
		if (index === -1) { return; }
		let copy = die.clone();
		copy.name = this.uniqueCopyName(die.name);
		this.dice.splice(index + 1, 0, copy);
	}
	uniqueCopyName(name) {
		let base = name.replace(/ copy( \d+)?$/, '');
		let candidate = base + ' copy';
		let n = 2;
		while (this.dice.some(function(d) { return d.name === candidate; })) {
			candidate = base + ' copy ' + n++;
		}
		return candidate;
	}
	removeDie(die) {
		const index = this.dice.indexOf(die);
		if (index != -1) {this.dice.splice(index, 1)};
	}
	moveDieIndex(from, to) {
		// keep 'to' and 'from' within index range
		let n = this.dice.length;
		to = (to < 0) ? 0 : (to > n) ? n : to;
		from = from < 0 ? 0 : (from > n) ? n : from;
		this.dice.splice(to, 0, this.dice.splice(from, 1)[0]);
	}
	rollDice(kept = []) {
		let rolls = [];
		let rollTotal = 0;
		let allNumeric = true;
		this.dice.forEach(function(die) {
			if (kept.indexOf(die) === -1) {
				die.rollDie();
			}
			rolls.push(die.roll);
			let value = parseInt(die.roll, 10);
			if (isNaN(value)) {
				allNumeric = false;
			} else {
				rollTotal += value;
			}
		});
		this.count++;
		this.history.push({
			count: this.count,
			roll: rolls.join(', '),
			rolls: rolls,
			kept: this.dice.map(function(die) { return kept.indexOf(die) !== -1; }),
			total: allNumeric ? rollTotal : 0
		});
	}
	clearHistory() {
		this.count = 0;
		this.history = [];
		this.dice.forEach(function(die) {
			die.clearHistory();
		});
	}
}
