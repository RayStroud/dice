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

Vue.component('action-menu', {
	data: function() {
		return { open: false };
	},
	mounted: function() {
		this.closeOnOutsideClick = function(event) {
			if (!this.$el.contains(event.target)) { this.open = false; }
		}.bind(this);
		this.closeOnEscape = function(event) {
			if (event.key === 'Escape') { this.open = false; }
		}.bind(this);
		document.addEventListener('click', this.closeOnOutsideClick);
		document.addEventListener('keydown', this.closeOnEscape);
	},
	beforeDestroy: function() {
		document.removeEventListener('click', this.closeOnOutsideClick);
		document.removeEventListener('keydown', this.closeOnEscape);
	},
	template: `
		<div class="action-menu" v-bind:class="{'is-open': open}">
			<button class="action-menu__trigger" v-on:click.stop="open = !open"
				aria-label="Options" v-bind:aria-expanded="open ? 'true' : 'false'">&#9776;</button>
			<div class="action-menu__panel" v-if="open" v-on:click="open = false">
				<slot></slot>
			</div>
		</div>`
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
			var bases = {large: 2.3, simple: 1.45, small: 0.95, tiny: 0.72};
			var base = bases[this.size] || bases.large;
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
	props: {
		die: { required: true },
		color: { type: String, default: '' },
		simple: { type: Boolean, default: false }
	},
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
		},
		toggleKeep: function() {
			if (this.canKeep) { this.die.kept = !this.die.kept; }
		}
	},
	template: `
		<div class="rollBox" v-bind:class="{'just-rolled': justRolled, 'is-kept': die.kept, 'can-keep': canKeep}"
			v-on:click="simple && toggleKeep()">
			<div class="rollBox__top" v-if="!simple">
				<div class="name">{{die.name}}</div>
				<button class="btn btn--small" v-on:click="roll()" v-bind:disabled="die.kept">{{die.roll ? 'Reroll' : 'Roll'}}</button>
			</div>
			<div class="rollBox__face">
				<die-face
					v-bind:size="simple ? 'simple' : 'large'"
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
					v-bind:title="die.kept ? 'Kept (click to release)' : 'Keep this die'"
					v-on:click.stop="toggleKeep()">
					<span class="keep-toggle__icon">{{die.kept ? '\u2605' : '\u2606'}}</span>
					<span class="keep-toggle__label">{{die.kept ? 'Kept' : 'Keep'}}</span>
				</button>
			</div>
			<div class="rollBox__history-label" v-if="!simple">History</div>
			<div class="history history--die" v-if="!simple">
				<div class="history-item" v-for="record in die.history.slice().reverse()">
					<span class="count">{{record.count}}</span>
					<die-face
						v-bind:size="simple ? 'tiny' : 'small'"
						v-bind:value="record.roll"
						v-bind:color="color">
					</die-face>
				</div>
			</div>
		</div>`
})
