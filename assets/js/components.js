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
	props: {
		label: { type: String, default: '' }
	},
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
			<button class="action-menu__trigger" v-bind:class="{'action-menu__trigger--labeled': label}"
				v-on:click.stop="open = !open"
				v-bind:aria-label="label || 'Options'" v-bind:aria-expanded="open ? 'true' : 'false'">
				<template v-if="label">{{label}} <span class="action-menu__caret">&#9662;</span></template>
				<template v-else>&#9776;</template>
			</button>
			<div class="action-menu__panel" v-if="open" v-on:click="open = false">
				<slot></slot>
			</div>
		</div>`
})

var DIE_FONT_EM = {large: 2.3, simple: 1.45, small: 0.95, tiny: 0.72};
var DIE_MAX_RATIO = 2.5;
var measureCanvas = null;
function measureTextWidth(text, fontPx, fontFamily) {
	if (!measureCanvas) { measureCanvas = document.createElement('canvas'); }
	var ctx = measureCanvas.getContext('2d');
	ctx.font = '800 ' + fontPx + 'px ' + fontFamily;
	return ctx.measureText(text).width;
}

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
			tumbleTimer: null,
			fit: null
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
			return this.fit ? { fontSize: this.fit.fontSize } : {};
		},
		faceStyle: function() {
			var style = this.color ? { '--die-accent': this.color } : {};
			if (this.fit) { style.width = this.fit.width; }
			return style;
		},
		valueTitle: function() {
			return this.fit && this.fit.truncated ? String(this.shown) : null;
		}
	},
	watch: {
		rolling: function(isRolling) {
			if (isRolling) {
				this.startTumble();
			} else {
				this.stopTumble();
			}
		},
		value: function() {
			this.$nextTick(this.fitToFace);
		},
		size: function() {
			this.$nextTick(this.fitToFace);
		}
	},
	mounted: function() {
		this.fitToFace();
		this.onResize = this.fitToFace.bind(this);
		window.addEventListener('resize', this.onResize);
		if (document.fonts && document.fonts.ready) {
			var self = this;
			document.fonts.ready.then(function() {
				if (!self._isDestroyed) { self.fitToFace(); }
			});
		}
		if (this.rolling) { this.startTumble(); }
	},
	beforeDestroy: function() {
		this.stopTumble();
		window.removeEventListener('resize', this.onResize);
	},
	methods: {
		fitToFace: function() {
			var el = this.$el;
			if (!el) { return; }
			var style = getComputedStyle(el);
			var height = parseFloat(style.height);
			if (!height) { return; }
			var horizontal = (parseFloat(style.paddingLeft) || 0) + (parseFloat(style.paddingRight) || 0)
				+ (parseFloat(style.borderLeftWidth) || 0) + (parseFloat(style.borderRightWidth) || 0);
			var vertical = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0)
				+ (parseFloat(style.borderTopWidth) || 0) + (parseFloat(style.borderBottomWidth) || 0);
			var innerSquare = Math.max(1, height - horizontal);
			var innerHeight = Math.max(1, height - vertical);
			var maxInner = Math.max(innerSquare, height * DIE_MAX_RATIO - horizontal);
			var emPx = parseFloat(style.fontSize) || 16;
			var baseFont = Math.min((DIE_FONT_EM[this.size] || DIE_FONT_EM.large) * emPx, innerHeight);
			var text = this.isEmpty ? '?' : String(this.value);
			var textWidth = measureTextWidth(text, baseFont, style.fontFamily || 'sans-serif') * 0.99 + 2;
			var innerWidth = Math.min(maxInner, Math.max(innerSquare, textWidth));
			var fontPx = baseFont;
			if (textWidth > maxInner) {
				fontPx = Math.max(baseFont * 0.3, baseFont * (maxInner / textWidth));
			}
			this.fit = {
				width: Math.ceil(innerWidth + horizontal) + 'px',
				fontSize: (fontPx / emPx) + 'em',
				truncated: false
			};
			this.refineFit(0);
		},
		refineFit: function(attempt) {
			var self = this;
			this.$nextTick(function() {
				if (self._isDestroyed || !self.fit) { return; }
				var valueEl = self.$refs.value;
				if (!valueEl) { return; }
				var deficit = valueEl.scrollWidth - valueEl.clientWidth;
				if (deficit <= 1) {
					if (self.fit.truncated) {
						self.fit = Object.assign({}, self.fit, {truncated: false});
					}
					return;
				}
				var height = parseFloat(getComputedStyle(self.$el).height);
				var maxWidth = Math.ceil(height * DIE_MAX_RATIO);
				var currentWidth = parseFloat(self.fit.width);
				if (currentWidth + deficit + 2 <= maxWidth) {
					self.fit = Object.assign({}, self.fit, {width: (currentWidth + deficit + 2) + 'px'});
				} else {
					var minFont = 0.3 * (DIE_FONT_EM[self.size] || DIE_FONT_EM.large);
					var nextFont = Math.max(minFont, parseFloat(self.fit.fontSize) * (valueEl.clientWidth / valueEl.scrollWidth) * 0.96);
					self.fit = Object.assign({}, self.fit, {
						width: maxWidth + 'px',
						fontSize: nextFont + 'em',
						truncated: true
					});
				}
				if (attempt < 2) {
					self.refineFit(attempt + 1);
				} else {
					self.fit = Object.assign({}, self.fit, {truncated: true});
				}
			});
		},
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
			<span class="die-face__value" ref="value" v-bind:style="valueStyle" v-bind:title="valueTitle">{{ shown }}</span>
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
