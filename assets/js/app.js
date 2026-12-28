var app = new Vue({
	el: '#app',
	data: {
		mode: 'setup',
		viewMode: 'box',
		roller: new Roller(),
		palette: ['#e8725c', '#4da3d4', '#5fbe85', '#e8b451', '#a67fd4', '#e07ca6']
	},
	methods: {
		adjustInputSize: function(input) {
			input.size = Math.max(input.value.length + 2, 3);
		},
		dieColor: function(index) {
			return this.palette[index % this.palette.length];
		},
		rollAll: function() {
			var boxes = this.$refs.rollBoxes || [];
			boxes.forEach(function(box) { box.startRolling(); });
			this.roller.rollDice();
			boxes.forEach(function(box, i) {
				setTimeout(function() { box.stopRolling(); }, 700 + i * 110);
			});
		}
	}
});
