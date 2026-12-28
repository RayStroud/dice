Vue.component('side-box', {
	props: ['die', 'sides', 'side', 'index'],
	template: `
		<div class="dieBox">
			<input v-model="side.value" class="value" type="text" size="3"
				onfocus="app.adjustInputSize(this)"
				oninput="app.adjustInputSize(this)">
			<input v-model="side.weight" class="weight" type="text" size="3"
				onchange="if(isNaN(this.value) || this.value < 1){this.value='1'};"
				onfocus="app.adjustInputSize(this)"
				oninput="app.adjustInputSize(this)">
			<div class="dieBox__actions">
				<button class="btn btn--icon" v-on:click="die.moveSideIndex(index,index-1)">&larr;</button>
				<button class="btn btn--icon btn--danger" v-on:click="die.removeSide(side)">&times;</button>
				<button class="btn btn--icon" v-on:click="die.moveSideIndex(index,index+1)">&rarr;</button>
			</div>
		</div>`
})
Vue.component('die-box', {
	props: ['roller', 'dice', 'die', 'index'],
	template: `
		<div class="diceBox">
			<input v-model="die.name" class="name" type="text" size="8"
					onfocus="app.adjustInputSize(this)"
					oninput="app.adjustInputSize(this)">
			<div class="diceBox__actions">
				<button class="btn btn--icon" v-on:click="roller.moveDieIndex(index,index-1);">&uarr;</button>
				<button v-on:click="roller.duplicateDie(die);">Duplicate</button>
				<button class="btn btn--danger" v-on:click="roller.removeDie(die);">Delete Dice</button>
				<button class="btn btn--icon" v-on:click="roller.moveDieIndex(index,index+1);">&darr;</button>
				<button v-on:click="die.newSide();">Add Side</button>
			</div>
			<side-box
				v-for="side in die.sides"
				v-bind:die="die"
				v-bind:sides="die.sides"
				v-bind:side="side"
				v-bind:index="die.sides.indexOf(side)">
			</side-box>
		</div>`
})
Vue.component('side-row', {
	props: ['die', 'sides', 'side', 'index'],
	template: `
		<tr class="dieRow">
			<td><input v-model="side.value" class="value" type="text"></td>
			<td class="weight-td"><input v-model="side.weight" class="weight" type="text"></td>
			<td><button class="btn btn--icon" v-on:click="die.moveSideIndex(index,index-1)">&uarr;</button></td>
			<td><button class="btn btn--icon" v-on:click="die.moveSideIndex(index,index+1)">&darr;</button></td>
			<td><button class="btn btn--icon btn--danger" v-on:click="die.removeSide(side)">&times;</button></td>
		</tr>`
})
Vue.component('die-table', {
	props: ['roller', 'dice', 'die', 'index'],
	template: `
		<table class="diceTable">
			<tr>
				<td colspan="2"><input v-model="die.name" class="name" type="text"></td>
				<td><button class="btn btn--icon" v-on:click="roller.moveDieIndex(index,index-1)">&uarr;</button></td>
				<td><button class="btn btn--icon" v-on:click="roller.moveDieIndex(index,index+1)">&darr;</button></td>
				<td><button class="btn btn--icon" title="Duplicate die" v-on:click="roller.duplicateDie(die);">&#10697;</button></td>
				<td><button class="btn btn--icon btn--danger" v-on:click="roller.removeDie(die);">&times;</button></td>
			</tr>
			<tr><td colspan="5"><button v-on:click="die.newSide();">Add Side</button></td></tr>
			<side-row
				v-for="side in die.sides"
				v-bind:die="die"
				v-bind:sides="die.sides"
				v-bind:side="side"
				v-bind:index="die.sides.indexOf(side)">
			</side-row>
		</table>`
})

Vue.component('die-face', {
	props: {
		value: { default: '?' },
		sides: { type: Array, default: function() { return []; } },
		rolling: { type: Boolean, default: false },
		size: { type: String, default: 'large' },
		color: { type: String, default: '' },
		kept: { type: Boolean, default: false }
	},
	data: function() {
		return {
			tumbleValue: '?',
			tumbleTimer: null
		};
	},
	computed: {
		isEmpty: function() {
			return this.value === null || this.value === undefined || this.value === '';
		},
		shown: function() {
			if (this.rolling) { return this.tumbleValue; }
			return this.isEmpty ? '?' : this.value;
		},
		valueStyle: function() {
			var base = this.size === 'small' ? 0.95 : 2.3;
			var len = String(this.shown).length;
			var factor = len <= 2 ? 1 : Math.max(0.3, 3.4 / len);
			return { fontSize: (base * factor) + 'em' };
		},
		faceStyle: function() {
			return this.color ? { '--die-accent': this.color } : {};
		}
	},
	watch: {
		rolling: function(isRolling) {
			if (isRolling) {
				this.startTumble();
			} else {
				this.stopTumble();
			}
		}
	},
	mounted: function() {
		if (this.rolling) { this.startTumble(); }
	},
	beforeDestroy: function() {
		this.stopTumble();
	},
	methods: {
		startTumble: function() {
			var self = this;
			this.stopTumble();
			this.tumbleValue = this.pickTumble();
			this.tumbleTimer = setInterval(function() {
				self.tumbleValue = self.pickTumble();
			}, 70);
		},
		pickTumble: function() {
			if (this.sides && this.sides.length) {
				return this.sides[Math.floor(Math.random() * this.sides.length)].value;
			}
			return Math.floor(Math.random() * 6) + 1;
		},
		stopTumble: function() {
			if (this.tumbleTimer) {
				clearInterval(this.tumbleTimer);
				this.tumbleTimer = null;
			}
		}
	},
	template: `
		<div class="die-face" v-bind:class="['die-face--' + size, {'is-rolling': rolling, 'is-empty': isEmpty && !rolling, 'is-kept': kept}]" v-bind:style="faceStyle">
			<span class="die-face__value" v-bind:style="valueStyle">{{ shown }}</span>
			<span class="die-face__keep" v-if="kept" title="Kept">&#9733;</span>
		</div>`
})

Vue.component('die-roll', {
	props: ['die', 'color'],
	data: function() {
		return {
			rolling: false,
			justRolled: false
		};
	},
	computed: {
		canKeep: function() {
			return this.die.roll !== null && this.die.roll !== undefined && this.die.roll !== '';
		}
	},
	methods: {
		startRolling: function() {
			this.rolling = true;
			this.justRolled = false;
		},
		stopRolling: function() {
			var self = this;
			this.rolling = false;
			this.justRolled = true;
			setTimeout(function() { self.justRolled = false; }, 420);
		},
		roll: function() {
			var self = this;
			if (this.rolling || this.die.kept || !this.canKeep) { return; }
			this.startRolling();
			this.die.rollDie();
			setTimeout(function() { self.stopRolling(); }, 700);
		}
	},
	template: `
		<div class="rollBox" v-bind:class="{'just-rolled': justRolled, 'is-kept': die.kept}">
			<div class="rollBox__top">
				<div class="name">{{die.name}}</div>
				<button class="btn btn--small" v-on:click="roll()" v-bind:disabled="die.kept">{{die.roll ? 'Reroll' : 'Roll'}}</button>
			</div>
			<div class="rollBox__face">
				<die-face
					v-bind:value="die.roll"
					v-bind:sides="die.sides"
					v-bind:rolling="rolling"
					v-bind:color="color"
					v-bind:kept="die.kept">
				</die-face>
			</div>
			<div class="rollBox__keep">
				<button class="keep-toggle" v-bind:class="{'is-kept': die.kept}"
					v-bind:disabled="!canKeep"
					v-on:click="die.kept = !die.kept">
					<span class="keep-toggle__icon">{{die.kept ? '\u2605' : '\u2606'}}</span>
					{{die.kept ? 'Kept' : 'Keep'}}
				</button>
			</div>
			<div class="rollBox__history-label">History</div>
			<div class="history history--die">
				<div class="history-item" v-for="record in die.history.slice().reverse()">
					<span class="count">{{record.count}}</span>
					<die-face size="small" v-bind:value="record.roll" v-bind:color="color"></die-face>
				</div>
			</div>
		</div>`
})
