var app = new Vue({
	el: '#app',
	data: {
		mode: 'setup',
		viewMode: 'box',
		simple: true,
		confirmClearDice: false,
		roller: new Roller(),
		palette: ['#e8725c', '#4da3d4', '#5fbe85', '#e8b451', '#a67fd4', '#e07ca6']
	},
	computed: {
		presetNames: function() {
			return Object.keys(PRESET_DICE);
		},
		savedSetups: function() {
			return Object.keys(SAVED_SETUPS).map(function(name) {
				return {
					name: name,
					description: SAVED_SETUPS[name].description,
					diceCount: SAVED_SETUPS[name].dice.length
				};
			});
		},
		keptCount: function() {
			return this.roller.dice.filter(function(die) { return die.kept; }).length;
		},
		allKept: function() {
			return this.roller.dice.length > 0 && this.keptCount === this.roller.dice.length;
		},
		rollButtonLabel: function() {
			if (this.keptCount > 0) { return 'Reroll Unkept Dice'; }
			return this.roller.count > 0 ? 'Reroll All Dice' : 'Roll All Dice';
		},
		keepAllLabel: function() {
			return this.keptCount > 0 ? 'Unkeep All' : 'Keep All';
		}
	},
	mounted: function() {
		this.onKeyDown = function(event) {
			if (event.key === 'Escape' && this.confirmClearDice) {
				this.confirmClearDice = false;
			}
		}.bind(this);
		document.addEventListener('keydown', this.onKeyDown);
	},
	beforeDestroy: function() {
		document.removeEventListener('keydown', this.onKeyDown);
	},
	methods: {
		clearAllDice: function() {
			this.roller.clearHistory();
			this.roller.dice = [];
			this.confirmClearDice = false;
		},
		loadSavedSetup: function(name) {
			if (this.roller.loadSetup(name)) {
				this.mode = 'roll';
			}
		},
		adjustInputSize: function(input) {
			input.size = Math.max(input.value.length + 2, 3);
		},
		dieColor: function(index) {
			return this.palette[index % this.palette.length];
		},
		toggleKeepAll: function() {
			var keep = this.keptCount === 0;
			this.roller.dice.forEach(function(die) {
				if (die.roll !== null && die.roll !== undefined && die.roll !== '') {
					die.kept = keep;
				}
			});
		},
		rollAll: function() {
			var boxes = this.$refs.rollBoxes || [];
			var kept = [];
			var rollingBoxes = [];
			boxes.forEach(function(box) {
				if (box.die.kept) {
					kept.push(box.die);
				} else {
					box.startRolling();
					rollingBoxes.push(box);
				}
			});
			if (!rollingBoxes.length) { return; }
			this.roller.rollDice(kept);
			rollingBoxes.forEach(function(box, i) {
				setTimeout(function() { box.stopRolling(); }, 700 + i * 110);
			});
		}
	}
});
