// https://developer.mozilla.org/en/JavaScript/Reference/Global_Objects/Function/bind
if (!Function.prototype.bind) {
	Function.prototype.bind = function (oThis) {
		if (typeof this !== "function") {
			// closest thing possible to the ECMAScript 5 internal IsCallable function
			throw new TypeError("Function.prototype.bind - what is trying to be bound is not callable");
		}

		var aArgs = Array.prototype.slice.call(arguments, 1), 
        	fToBind = this, 
        	fNOP = function () {},
        	fBound = function () {
        		return fToBind.apply(this instanceof fNOP && oThis
                                 ? this
                                 : oThis,
                               aArgs.concat(Array.prototype.slice.call(arguments)));
        };

        fNOP.prototype = this.prototype;
        fBound.prototype = new fNOP();

        return fBound;
	};
}


// IE6 e IE8 funcionan incorrectamente al anidar draggables
// http://bugs.jqueryui.com/ticket/4333
$.extend($.ui.draggable.prototype, (function (orig) {
          return {
            _mouseCapture: function (event) {
              var result = orig.call(this, event);
              if (result && $.browser && $.browser.msie) event.stopPropagation();
              return result;
            }
          };
})($.ui.draggable.prototype["_mouseCapture"]));


var module_name = 'control_panel';
var App = null;

function panelIsPersian() {
    return var_init.PANEL_LANGUAGE === 'fa';
}

// Retain unchanged models; transmit only changed or removed channel records.
function applyCallCollectionChanges(pbxobject, changes) {
    for (var field in changes) {
        if (field !== 'active' && field !== 'callers') continue;
        var delta = changes[field];
        var current = pbxobject.get(field) || [];
        var replaced = Object.create(null);
        delta.remove.forEach(function(channel) { replaced[channel] = true; });
        delta.upsert.forEach(function(call) { replaced[call.Channel] = true; });
        var next = current.filter(function(call) {
            var channel = typeof call.get === 'function' ? call.get('Channel') : call.Channel;
            return !replaced[channel];
        });
        delta.upsert.forEach(function(call) {
            if (field === 'active') {
                call.localExtension = pbxobject.get('extension');
                next.push(App.ActiveChannel.create(call));
            } else {
                next.push(call);
            }
        });
        if (field === 'callers') {
            next.sort(function(a, b) { return (a.Position || 0) - (b.Position || 0); });
        }
        if (field === 'callers' && typeof pbxobject.setCallers === 'function') {
            pbxobject.setCallers(next);
        } else {
            pbxobject.set(field, next);
        }
    }
}

//Redireccionar la página entera en caso de que la sesión se haya perdido
function verificar_error_session(respuesta)
{
	if (respuesta['statusResponse'] == 'ERROR_SESSION') {
		if (respuesta['error'] != null && respuesta['error'] != '')
			alert(respuesta['error']);
		window.open(var_init.PANEL_STANDALONE ? '/monitoring' : '/index.php', '_self');
	}
}

$(document).ready(function() {
	// Inicialización de Ember.js
	App = Ember.Application.create({
		/*
		LOG_TRANSITIONS: true,
		LOG_ACTIVE_GENERATION: true,
		LOG_VIEW_LOOKUPS: true,
		*/
		rootElement:	'#controlPanelApplication'
	});
	initializeJQueryUIViews();
	/* Este objeto contiene un timer regular que actualiza la propiedad tick500
	 * cada 500 milisegundos. Si algún objeto tiene una propiedad computada que
	 * observa la propiedad tick500, tendrá la oportunidad de actualizar un
	 * contador de tiempo. */
	App.Ticks = Ember.Object.extend({
		serverdiff: null,	// Diferencia entre servidor y cliente
		timer: null,
		
		// La propiedad que actualiza la estimación de la hora del SERVIDOR
		tick500: null,
		
		// Iniciar la estimación de la hora del SERVIDOR
		initTick: function(v) {
			if (this.get('tick500') == null) this.set('tick500', v);
			
			var ahora = new Date();
			var d = new Date();
			d.setTime(v * 1000 - ahora.getTime());
			this.set('serverdiff', d);
						
			if (this.timer != null) clearInterval(this.timer);
			this.timer = setInterval(this.updateTick.bind(this), 500);
		},
		
		updateTick: function() {
			var ahora = new Date();
			this.set('tick500', ahora.getTime() + this.get('serverdiff').getTime());
		}
	});
	App.ticks = App.Ticks.create({});
	App.ticks.initTick(var_init['TIMESTAMP_START']);
	
	/* Este objeto representa un canal activo dentro de una extensión o troncal */
	App.ActiveChannel = Ember.Object.extend({
		Channel:			null,
		CallerIDNum:		null,
		CallerIDName:		null,
		Since:				null,
		BridgedChannel:		null,
		ConnectedLineNum:	null,
		ConnectedLineName:	null,
		ChannelStateDesc:	null,
		Context:			null,
		Extension:			null,
		Priority:			null,
		Application:		null,
		AppData:			null,
		
        localExtension: null,
        remoteExten: function() {
            // A dialplan destination can be this phone's own extension. Prefer
            // the connected party, then a remote dialled number, then caller ID.
            var local = this.get('localExtension');
            var fields = ['ConnectedLineNum', 'Extension', 'CallerIDNum'];
            for (var i = 0; i < fields.length; i++) {
                var number = this.get(fields[i]);
                if (number != null && number !== '' && number !== '<unknown>' &&
                    number !== 'unknown' && (local == null || String(number) !== String(local))) {
                    return number;
                }
            }
            return null;
        }.property('localExtension', 'Extension', 'ConnectedLineNum', 'CallerIDNum'),
		formatSince: function() {
			var since = this.get('Since');
			//console.log(since);
			if (since == null) return '???';
			return formatoMilisegundo((App.ticks.get('tick500') - since * 1000));
		}.property('App.ticks.tick500')
	});
	
	/* Este objeto representa una extensión telefónica local al servidor */
	App.Extension = Ember.Object.extend({
		channel:		null,
		tech:			null,
		extension:		null,
		description:	null,
		current_area:	'Extension',	// Extension,Area1,Area2,Area3
		mailbox:		null,
		UrgMessages:	0,
		NewMessages:	0,
		OldMessages:	0,
		ip:				null,
		registered:		false,
		active:			null,
		
		init: function() {
			var active = this.get('active');
			if (active == null) active = [];
			this.setActive(active);
		},
		idattr: function() {
			return this.get('channel');
		}.property('channel'),
		
		setActive: function(active) {
    //console.log(active);
    for (var i = 0; i < active.length; i++) {
        active[i].localExtension = this.get('extension');
        active[i] = App.ActiveChannel.create(active[i]);
    }
    this.set('active', active);
},

		// Estado de la extensión o troncal: Up|Ringing|Down
		trunkstate: function () {
			var active = this.get('active');
			var ringing = false;
			for (var i = 0; i < active.length; i++) {
				var st = active[i].get('ChannelStateDesc');
				if (st == 'Up') return 'Up';
				if (st == 'Ringing' || st == 'Ring') ringing = true;
			}
			return ringing ? 'Ringing' : 'Down';
		}.property('active', 'active.@each.ChannelStateDesc'),
		
		// Bandera que indica si hay nuevos mensajes
		unreadMail: function() {
			return (this.get('NewMessages') > 0);
		}.property('NewMessages'),
		
		// Observador que guarda el área asignada a esta extensión
		saveArea: function() {
			$.post('index.php?menu=' + module_name + '&rawmode=yes', {
				menu:		module_name, 
				rawmode:	'yes',
				action:		'updateExtensionPanel',
				panel:		this.get('current_area'),
				extension:	this.get('extension')
			},
			function(respuesta) {
				verificar_error_session(respuesta);
				if (respuesta.status == 'error') {
					alert(respuesta.message);
				}
			}.bind(this), 'json');
		}.observes('current_area')
	});
	
	/* Este objeto representa una troncal IP */
	App.IPTrunk = Ember.Object.extend({
		channel:		null,
		tech:			null,
		description: function () {
			return this.get('channel');
		}.property('channel'),
		ip:				null,
		registered:		false,
		active:			null,
		
		init: function() {
			var active = this.get('active');
			if (active == null) active = [];
			this.setActive(active);
		},
		idattr: function() {
			return this.get('channel');
		}.property('channel'),
		// Actualizar los canales activos según la lista indicada
		setActive: function(active) {
			for (var i = 0; i < active.length; i++)
				active[i] = App.ActiveChannel.create(active[i]);
			this.set('active', active);
		}
	});
	
	/* Este objeto representa una sola línea física de un span DAHDI */
	App.DAHDIChan = Ember.Object.extend({
		chan:		null,	// Número de la línea física
		active:		null,	// Lista de canales no asociados con una línea física
		Alarm:		null,	// Alarma asociada al canal
		init: function() {
			var active = this.get('active');
			if (active == null) active = [];
			this.setActive(active);
		},
		// Actualizar los canales activos según la lista indicada
		setActive: function(active) {
			for (var i = 0; i < active.length; i++)
				active[i] = App.ActiveChannel.create(active[i]);
			this.set('active', active);
		},
		alarmstyle: function () {
			var style = 'display: inline-block; min-width: 10px; padding: 2px;';
			switch (this.get('Alarm')) {
			case 'No Alarm':		style += 'background-color: green;'; break;
			case 'Red Alarm':		style += 'background-color: red;'; break;
			case 'Yellow Alarm':	style += 'background-color: yellow;'; break;
			case 'Blue Alarm':		style += 'background-color: blue;'; break;
			case 'Recovering':		style += 'background-color: orange;'; break;
			case 'Loopback':		style += 'background-color: purple;'; break;
			case 'Not Open':		style += 'background-color: silver;'; break;
			case 'None':			style += 'background-color: black;'; break;
			}
			return style;
		}.property('Alarm')
	});
	
	/* Este objeto representa un span DAHDI que contiene líneas telefónicas */
	App.DAHDISpan = Ember.Object.extend({
		span:		null,	// Número del span
		active:		null,	// Lista de canales no asociados con una línea física
		chan:		null,	// Lista de líneas físicas
		
		init: function() {
			var active = this.get('active');
			if (active == null) active = [];
			this.setActive(active);
			
			var chan = this.get('chan');
			if (chan == null) chan = [];
			this.setChan(chan);
		},
		idattr: function() {
			return 'DAHDI/' + this.get('span');
		}.property('span'),
		// Actualizar los canales activos según la lista indicada
		setActive: function(active) {
			for (var i = 0; i < active.length; i++)
				active[i] = App.ActiveChannel.create(active[i]);
			this.set('active', active);
		},
		setChan: function (chan) {
			for (var i = 0; i < chan.length; i++)
				chan[i] = App.DAHDIChan.create(chan[i]);
			this.set('chan', chan);
		},
		formatChanRange: function() {
			var chanlist = this.get('chan').mapBy('chan');
			var spanstart = null;
			var spanend = null;
			var spandesc = '';
			
			for (var i = 0; i < chanlist.length; i++) {
				if (spanstart == null) {
					spanstart = spanend = chanlist[i];
				} else if (spanend + 1 == chanlist[i]) {
					spanend = chanlist[i];
				} else {
					if (spandesc != '') spandesc += ',';
					spandesc += spanstart + '-' + spanend;
					spanstart = spanend = chanlist[i];
				}
			}
			if (spandesc != '') spandesc += ',';
			spandesc += spanstart + '-' + spanend;
			return spandesc;
		}.property('chan.@each')
	});
	
	/* Este objeto representa un miembro de una cola */
	App.QueueMember = Ember.Object.extend({
		fullchannel: null,
		shortchannel: function() {
			var regexp = /^.+?\/(\d+)/;
			var regs = regexp.exec(this.get('fullchannel'));
			return (regs != null) ? regs[1] : this.get('fullchannel');
		}.property('fullchannel')
	});
    function formatQueueWait(since) {
        if (since === null) return null;
        return formatoMilisegundo(Math.max(0, App.ticks.get('tick500') - since * 1000));
    }

    App.QueueCaller = Ember.Object.extend({
        queueStart: function() {
            var since = Number(this.get('QueueSince'));
            return Number.isFinite(since) && since > 0 ? since : null;
        }.property('QueueSince'),

        formatWait: function() {
            return formatQueueWait(this.get('queueStart'));
        }.property('queueStart', 'App.ticks.tick500')
    });

	App.Queue = Ember.Object.extend({
		extension:		null,
		description:	null,
		members:		null,
		callers:		null,
        hasLongestWait: false,
		
		init: function() {
			this.setCallers(this.get('callers') || []);
			var members = this.get('members');
			if (members == null) members = [];
			this.setMembers(members);
		},
		idattr: function() {
			return 'QUEUE/' + this.get('extension');
		}.property('extension'),
	
        setCallers: function(callers) {
            this.set('callers', callers.map(function(caller) {
                return caller instanceof App.QueueCaller ? caller : App.QueueCaller.create(caller);
            }));
        },

        oldestQueueSince: function() {
            return this.get('callers').reduce(function(oldest, caller) {
                var since = caller.get('queueStart');
                return since !== null && (oldest === null || since < oldest) ? since : oldest;
            }, null);
        }.property('callers.@each.queueStart'),

        oldestWait: function() {
            return formatQueueWait(this.get('oldestQueueSince'));
        }.property('oldestQueueSince', 'App.ticks.tick500'),

		setMembers: function (members) {
			//console.log(members)
			for (var i = 0; i < members.length; i++)
				members[i] = App.QueueMember.create({
					fullchannel: members[i]
				});
			this.set('members', members);
		}
	});


	App.Conference = Ember.Object.extend({
		extension:		null,
		description:	null,
		callers:		null,
		Since:			null,

		init: function() {
			if (this.get('callers') == null) this.set('callers', []);
		},
		idattr: function() {
			return 'CONFERENCE/' + this.get('extension');
		}.property('extension'),
		updateConfStart: function() {
			var callers = this.get('callers');
			if (callers.length <= 0) {
				this.set('Since', null);
				return;
			}
			var since = this.get('Since');
			for (var i = 0; i < callers.length; i++) {
				if (since == null || callers[i].ConfSince < since) {
					since = callers[i].ConfSince;
				}
			}
			this.set('Since', since);
		}.observes('callers.@each'),
		formatSince: function() {
			var since = this.get('Since');
			if (since == null) return '???';
			return formatoMilisegundo((App.ticks.get('tick500') - since * 1000));
		}.property('Since', 'App.ticks.tick500')
	});
	
	App.Parkinglot = Ember.Object.extend({
		extension:	null,
		Channel:	null,
		Since:		null,
		Timeout:	null,
		
		idattr: function() {
			return 'PARKLOT/' + this.get('extension');
		}.property('extension'),
		shortchannel: function() {
			var regexp = /^.+?\/(\d+)/;
			var regs = regexp.exec(this.get('Channel'));
			return (regs != null) ? regs[1] : this.get('Channel');
		}.property('Channel'),
		formatTimeout: function() {
			var since = this.get('Since');
			var timeout = this.get('Timeout');
			if (since == null || timeout == null) return '???';
			return formatoMilisegundo(Math.max(0, (Number(since) + Number(timeout)) * 1000 - App.ticks.get('tick500')));
		}.property('Since', 'Timeout', 'App.ticks.tick500')
	});
	
	/* El siguiente controlador contiene una lista de objetos que se actualizan
	 * dentro de un panel. Estos objetos que se actualizan pueden ser 
	 * extensiones, troncales, colas, o conferencias. */
	App.PBXPanelController = Ember.ArrayController.extend({
		name:				null,
		width:				null,
		height:				null,
		color:				null,
		description:		null,
		typedclass:			null,	// Clase para inicializar hijos
		parentcontroller:	null,	// Controlador del desktop
		finishedloading:	false,
		
        areaNumber: 0,
        isAreaHidden: function() {
            var number = this.get('areaNumber');
            if (!number || number <= this.get('parentcontroller.visibleAreaLimit')) return false;
            var description = this.get('description');
            return this.get('length') === 0 && (!description || description === 'Area ' + number);
        }.property('areaNumber', 'description', 'length', 'parentcontroller.visibleAreaLimit'),

		editing: false,
		
		actions: {
			edit: function () {
				this.set('editing', true);
			},
			save: function () {
				$.post('index.php?menu=' + module_name + '&rawmode=yes', {
					menu:		module_name, 
					rawmode:	'yes',
					action:		'updatePanelDesc',
					panel:		this.get('name'),
					description:this.get('description')
				},
				function(respuesta) {
					verificar_error_session(respuesta);
					if (respuesta.status == 'error') {
						alert(respuesta.message);
					}
				}.bind(this), 'json');
				this.set('editing', false);
			},
			dialvoicemail: function(sourceExtension) {
				$.post('index.php?menu=' + module_name + '&rawmode=yes', {
					menu:		module_name, 
					rawmode:	'yes',
					action:		'voicemailExtension',
					source:		sourceExtension.get('extension')
				},
				function(respuesta) {
					verificar_error_session(respuesta);
					if (respuesta.status == 'error') {
						alert(respuesta.message);
					}
				}.bind(this), 'json');
			}
		},
		findIndexBy: function(key, value) {
			for (var i = 0; i < this.get('length'); i++) {
				if (this.objectAt(i).get(key) == value) {
					return i;
				}
			}
			return null;
		},
		addTypedObject: function(obj) {
			var typedclass = this.get('typedclass');
			if (typedclass == null) {
				console.debug('Uninitialized typedclass');
				console.debug(obj);
				return;
			}
			this.addObject(typedclass.create(obj));
		}
	});

	/* La siguiente vista es la vista base que se usa para representar un panel. */
	App.PBXPanelView = Ember.View.extend(JQ.Widget, {
		uiType: ['resizable'],
		uiOptions: ['autoHide', 'minWidth', 'minHeight'],
		uiEvents: ['stop'],
		tagName: 'li',
        autoHide: true,	// Esconder manijas de redimensionamiento
        minWidth: 380,
        minHeight: 100,
		
		stop: function (event, ui) {
			var controller = this.get('controller');
			var desktopController = this.get('parentView.controller');
			desktopController.updatePanelSize(controller.get('name'), ui.size.width, ui.size.height);
		},
     
		classNames: ['pbxpanel'],
        classNameBindings: ['controller.isAreaHidden:area-hidden'],
        didInsertElement: function() {
            this._super();
            var search = this.$('.extension-search');
            if (search.length) {
                search.val(this.get('controller.parentcontroller.extensionSearch'));
                this.$('.extension-status-filter').val(this.get('controller.parentcontroller.extensionFilter'));
            }
            if (!this.$('.panel-compact').length) return;
            try {
                this.applyCompactLayout(window.localStorage.getItem(this.compactStorageKey()) === 'compact');
            } catch (error) {
                // Storage can be disabled. The toggle still works for this visit.
            }
        },

        compactStorageKey: function() {
            return 'issabel-call-monitoring:' + window.location.pathname + ':' + this.get('controller.name');
        },

        applyCompactLayout: function(compact) {
            this.$().toggleClass('panel-is-compact', compact);
            this.$('.panel-compact').attr('aria-pressed', String(compact));
        },

        click: function(event) {
            if (!$(event.target).closest('.panel-compact').length) return;
            var compact = !this.$().hasClass('panel-is-compact');
            this.applyCompactLayout(compact);
            try {
                window.localStorage.setItem(this.compactStorageKey(), compact ? 'compact' : 'full');
            } catch (error) {
                // Keep the selected layout until the page closes.
            }
            return false;
        },

        input: function(event) {
            if ($(event.target).is('.extension-search')) {
                this.set('controller.parentcontroller.extensionSearch', event.target.value);
            }
        },

        change: function(event) {
            if ($(event.target).is('.extension-status-filter')) {
                this.set('controller.parentcontroller.extensionFilter', event.target.value);
            }
        },

		attributeBindings: ['style'],
		style: function() {
			var s = '';
			//if (this.get('controller.width') != null) s += 'width: ' + this.get('controller.width') + 'px; ';
			if (this.get('controller.height') != null) s += 'height: ' + this.get('controller.height') + 'px; ';
			//if (this.get('controller.color') != null) s += 'background-color: ' + this.get('controller.color') + '; ';
			return s;
		}.property('controller.width', 'controller.height', 'controller.color')
	});
    App.ParkingPanelController = App.PBXPanelController.extend({
        parkedCount: function() {
            return this.reduce(function(count, slot) {
                return count + (slot.get('Channel') ? 1 : 0);
            }, 0);
        }.property('@each.Channel')
    });

    App.ParkingPanelView = App.PBXPanelView.extend({
        classNames: ['parking-panel'],
        uiType: [],
        uiOptions: [],
        uiEvents: [],
        lastOccupied: null,

        didInsertElement: function() {
            this._super();
            this.syncParkingDisclosure();
        },

        syncParkingDisclosure: function() {
            var occupied = this.get('controller.parkedCount') > 0;
            var details = this.$('.parking-disclosure');
            if (!details || !details.length || this.lastOccupied === occupied) return;
            this.lastOccupied = occupied;
            details.prop('open', occupied);
        }.observes('controller.parkedCount')
    });

	App.EditableTitleView = Ember.View.extend({
		tagName: 'dt',
		templateName: 'editable-title'
	});
	App.SortablePanelView = Ember.View.extend(JQ.Widget, {
		uiType:			'sortable',
		uiOptions:		['connectWith', 'revert', 'cursor', 'cancel', 'items'],
		uiEvents:		['receive', 'update'],
		classNames:		['sortablepanelview'],
		connectWith:	'.sortablepanelview',
		items: '> .ExtensionStyle:not(.extension-filtered-out)',
		cancel: 'input,textarea,button,select,option,.extension-originate-handle',
		revert:			true,
		cursor:			'crosshair',
		
		// Obtener índice donde colocar el item, o null si se coloca al final
		getInsertPos: function(item) {
			var controller = this.get('controller');
			var insertpos = null;
			var place_id = item.nextAll('div').first().attr('data-idattr');
			
			if (place_id != null) {
				insertpos = controller.findIndexBy('idattr', place_id);
			}
			return insertpos;
		},
		
		update: function (event, ui) {
			var sel = '#' + ui.item.attr('id');
			var div_set = this.get('ui').children(sel);
			
			/* El evento update se ejecuta para todo cambio de DOM en la lista,
			 * pero el item insertado es localizable sólo cuando se arrastra
			 * desde la misma lista. Por lo tanto, div_set tendrá contenido sólo
			 * si el elemento arrastrado procede de la misma lista.
			 * 
			 * Para la lista de elementos de PBX, se debe buscar la posición
			 * adecuada en la lista para el cambio de posición. Luego se cancela
			 * el movimiento por ratón, y se repite el movimiento a través de
			 * los controladores.
			 * 
			 * Si div_set.length es 0, entonces la actualización corresponde a
			 * un arrastre entre dos paneles, y esto se maneja en el evento
			 * receive().
			 */
			if (div_set.length > 0) {
				var controller = this.get('controller');
				
				// Véase comentario de orden de operaciones en receive()
				var dropped_id = ui.item.attr('data-idattr');
				var removepos = null;
				var insertpos = this.getInsertPos(div_set);

				removepos = controller.findIndexBy('idattr', dropped_id);

				this.get('ui').sortable('cancel');

				if (removepos == null) {
					console.error('BUG: failed to find extension for ' + dropped_id + ' in controller!');
					return;
				}
				
				// Se repite el cambio de posición a través del controlador.
				this.moveExtension(controller, removepos, controller, insertpos);
			}
		},
		receive: function (event, ui) {
			var dropped_id = ui.item.attr('data-idattr');
			var dstController = this.get('controller');			

			// Localizar el DesktopController
			var parentController = dstController.get('parentcontroller');
			
			// Localizar la extensión que debe de quitarse
			var r = parentController.localizarControladorExtension('idattr', dropped_id);
			var srcController = null;
			if (r != null) {
				srcController = r[0];
				var removepos = r[1];
			}
			if (srcController == null) {
				console.error('BUG: failed to fetch srcController for extension!');
				ui.sender.sortable('cancel'); return;
			}
			
			/* El orden de operaciones es importante. Primero hay que calcular
			 * las posiciones fuente y destino de la extensión a mover, SIN
			 * MODIFICAR LOS CONTROLADORES. Luego de aprobar el movimiento
			 * de la extensión, y sabiendo la posición de inserción, se cancela
			 * el drag, y a continuación se modifican los controladores para
			 * que estos sean los que modifiquen el UI. 
			 */

			// Agregar la extensión en la posición indicada por el drop
			var insertpos = this.getInsertPos(ui.item);
			
			ui.sender.sortable('cancel');
			var extension = this.moveExtension(srcController, removepos, dstController, insertpos);
			extension.set('current_area', dstController.get('name'));
		},
		moveExtension: function(srcController, removepos, dstController, insertpos) {
			var extension = srcController.objectAt(removepos);
			srcController.removeAt(removepos);
			if (insertpos != null) {
				if (srcController == dstController && removepos < insertpos) {
					insertpos--;
				}
				dstController.insertAt(insertpos, extension);
			} else {
				dstController.addObject(extension);
			}
			return extension;
		}
	});

	// La siguiente vista contiene elementos que se reordenan
	App.BaseSortableView = Ember.View.extend(JQ.Widget, {
		uiType: ['sortable'],
		//tagName: 'ul',
		classNames: ['lisortable'],
		uiOptions: ['opacity', 'cursor', 'cancel'],
		cancel: 'input,textarea,button,select,option,.extension-originate-handle',
		cursor: 'move'
	});
	
	// La siguiente vista tiene además de reordenamiento, aplicado jquery.faq
	App.FAQView = App.BaseSortableView.extend({
		tagName: 'dl',
		didInsertElement: function () {
			var ui = this.$();
			ui.faq();
		}
	});
	
	/* La siguiente vista es la vista base que se usa para representar una 
	 * extensión. En esta vista, y en todas las otras vistas que representan
	 * un solo element, el valor de context es la extensión/cola/otro elemento.
	 */
	App.PBXElementView = Ember.View.extend({
		classNames: ['pbxelement'],
		classNameBindings: ['context.registered:pbxactive'],
		attributeBindings: ['dataIdattr:data-idattr'],
		dataIdattr: function() {
			return this.get('context.idattr');
		}.property('context.idattr'),
		truncatedDescription: function() {
			var s = this.get('context.description');
			if (s.length <= 15) return s;
			return s.substr(0, 15) + '...';
		}.property('context.description')
	});
    function normalizeExtensionSearch(value) {
        return String(value == null ? '' : value)
            .replace(/[۰-۹٠-٩]/g, function(digit) {
                return String(digit.charCodeAt(0) & 15);
            })
            .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/\u200c/g, '')
            .trim().toLowerCase();
    }

	App.ExtensionView = App.PBXElementView.extend(JQ.Widget, {
        classNames: ['ExtensionStyle'],
        uiType: ['droppable'],
        uiOptions: ['accept'],
        uiEvents: ['over', 'out', 'drop'],
        accept: function(source) {
            return source.is('.extension-originate-handle') && source.closest('.ExtensionStyle')[0] !== this;
        },
        over: function() {
            this.$().addClass('extension-drop-target');
        },
        out: function() {
            this.$().removeClass('extension-drop-target');
        },
        drop: function(event, ui) {
            this.out();
            originateFromDrag(this, ui);
        },
		classNameBindings: ['onCall:pbx-in-call', 'filteredOut:extension-filtered-out'],
        filteredOut: function() {
            var search = normalizeExtensionSearch(this.get('controller.parentcontroller.extensionSearch'));
            var filter = this.get('controller.parentcontroller.extensionFilter');
            if (filter === 'online' && !this.get('context.registered')) return true;
            if (filter === 'on-call' && !this.get('onCall')) return true;
            return search !== '' &&
                normalizeExtensionSearch(this.get('context.extension')).indexOf(search) === -1 &&
                normalizeExtensionSearch(this.get('context.description')).indexOf(search) === -1;
        }.property('controller.parentcontroller.extensionSearch', 'controller.parentcontroller.extensionFilter',
            'context.registered', 'onCall', 'context.extension', 'context.description'),
		onCall: function() {
			return this.get('context.trunkstate') === 'Up';
		}.property('context.trunkstate'),
		templateName: 'extension',
		click: function(event) {
    // Obtener los atributos de la vista
    const attributes = event.currentTarget.attributes;
    // Llamar a la función selectExtension con los atributos
    const monitorElements = event.currentTarget.querySelectorAll('.monitor');
    const titleData = {};
    
	    // Itera sobre los elementos encontrados y agrega los valores al objeto
	    monitorElements.forEach(function(monitorElement, index) {
      // Obtiene el valor del atributo 'title' de cada elemento
      const title = monitorElement.getAttribute('title');
      // Asigna el valor al objeto usando un nombre de propiedad basado en el índice
      titleData[`title${index + 1}`] = title;
    });
    // Muestra el objeto con los valores en la consola
    selectExtension(attributes, titleData);
	},
		// Elegir un icono de telefono según el estado de la extensión
		extensionIcon: function() {
			var st = this.get('context.trunkstate');
			var iconpath = 'modules/' + module_name + '/images/';
			if (st == 'Up')
				return iconpath + 'icon_upPhone.png';
			else if (st == 'Ringing')
				return iconpath + 'phoneRinging.png';
			else
				return iconpath + 'phhonez0.png';
		}.property('context.trunkstate')
	});
	App.QueueView = App.PBXElementView.extend({
		classNames: ['pbxelement', 'pbxactive'],
		classNameBindings: ['context.hasLongestWait:queue-longest-wait'],
		templateName: 'queue'
	});
	App.ConferenceView = App.PBXElementView.extend({
		classNames: ['pbxelement', 'pbxactive'],
		templateName: 'conference'
	});
	App.ParkinglotView = App.PBXElementView.extend({
		classNames: ['pbxelement', 'pbxactive'],
		templateName: 'parkinglot'
	});
	App.IPTrunkView = App.PBXElementView.extend({
		templateName: 'iptrunk'
	});
	App.DAHDISpanView = App.PBXElementView.extend({
		classNames: ['pbxelement', 'pbxactive'],
		templateName: 'dahdispan'
	});
	
	/* La siguiente vista representa un icono que puede recibir un teléfono
	 * arrastrado para realizar una llamada hacia la extensión que posee la
	 * vista. */
	App.DroppableIconView = Ember.View.extend(JQ.Widget, {
		uiType:				['droppable'],
		uiEvents:			['drop'],
		tagName:			'img',
		classNames:			['icon'],
		attributeBindings:	['icon:src'],
		icon: null,	// <-- seteado en la plantilla con cada icono requerido
		
		drop: function(event, ui) {
			originateFromDrag(this, ui);
		}
	});
	

    function originateFromDrag(targetView, ui) {
        if (!ui || !ui.draggable) return;

        var sourceCard = ui.draggable.closest('.ExtensionStyle');
        var sourceId = sourceCard.attr('data-idattr');
        var target = targetView.get('context.extension');
        var controller = targetView.get('controller.parentcontroller');
        if (!sourceId || !target || !controller || sourceCard.data('originatePending')) return;

        var found = controller.localizarControladorExtension('idattr', sourceId);
        if (!found) return;

        var source = found[0].objectAt(found[1]).get('extension');
        if (!source || String(source) === String(target)) return;

        sourceCard.data('originatePending', true);
        $.post('index.php?menu=' + module_name + '&rawmode=yes', {
            menu: module_name,
            rawmode: 'yes',
            action: 'callExtension',
            source: source,
            target: target
        }, function(response) {
            verificar_error_session(response);
            if (response.status === 'error') alert(response.message || (panelIsPersian() ? 'ایزابل نتوانست تماس را برقرار کند.' : 'Issabel could not originate the call.'));
        }, 'json').fail(function() {
            alert(panelIsPersian() ? 'ارسال درخواست تماس ممکن نشد.' : 'The call request could not be sent.');
        }).always(function() {
            sourceCard.removeData('originatePending');
        });
    }

	/* La siguiente vista representa un icono de teléfono que puede ser 
	 * arrastrado además de recibir arrastres. */
	App.DraggablePhoneIconView = App.DroppableIconView.extend({
        classNames: ['extension-originate-handle'],
        attributeBindings: ['title', 'role', 'tabindex'],
        role: 'button',
        tabindex: 0,
        uiType: ['draggable'],
        uiEvents: [],
        uiOptions: ['revert', 'cursor', 'zIndex', 'helper'],
        revert: 'invalid',
        cursor: 'grabbing',
        zIndex: 1100,
        helper: function() {
            return $(this).clone().removeAttr('id').addClass('extension-drag-preview')
                .appendTo(document.fullscreenElement || document.body);
        },

		callFromWebphone: function(event) {
            event.preventDefault();
            event.stopPropagation();
            var targetExtension = this.get('context.extension');
            if (targetExtension !== null && targetExtension !== undefined) {
                window.dispatchEvent(new CustomEvent('monitor-phone:call', {
                    detail: { number: String(targetExtension) }
                }));
            }
            return false;
        },

        click: function(event) {
            if (event.detail > 1 || (event.originalEvent && event.originalEvent.detail > 1)) {
                event.stopPropagation();
                return false;
            }
            return this.callFromWebphone(event);
        },

        keyDown: function(event) {
            if (event.keyCode === 13 || event.keyCode === 32) {
                if (!event.originalEvent || !event.originalEvent.repeat) return this.callFromWebphone(event);
                event.preventDefault();
                return false;
            }
        }
    });
	
	/* El siguiente controlador es el controlador de más alto nivel. Este 
	 * controlador modela el escritorio que se muestra en la pantalla. El 
	 * escritorio contiene paneles (PBXPanelController) que a su vez contienen 
	 * objetos que se actualizan. Este controlador administra las llamadas
	 * AJAX que actualizan en tiempo real los objetos. */
	App.DesktopController = Ember.ObjectController.extend({
		// Los siguientes controladores son las áreas a mostrar
		extensions:			null,
		area1: 				null,
		area2: 				null,
		area3: 				null,
		queues:				null,
		dahdi:				null,
		iptrunks: 			null,
		conferences:		null,
		parkinglots:		null,
		longPoll:			null,	// Objeto de POST largo
		estadoClienteHash: 	var_init['ESTADO_CLIENTE_HASH'],	// Hash del estado del cliente
		connected:			false,
		reconnectTimer: null,
		stopping: false,
		summaryReady: false,
		extensionSearch: '',
		extensionFilter: 'all',
		lastSuccessfulUpdate: null,
		summaryTotal: 0,
		summaryOnline: 0,
		summaryOffline: 0,
		summaryOnCall: 0,
		summaryWaiting: 0,

        areaPanels: null,
        visibleAreaLimit: 1,

        areaLayoutKey: function() {
            return 'issabel-call-monitoring:' + window.location.pathname + ':extension-areas';
        },

        canAddExtensionArea: function() {
            return (this.get('areaPanels') || []).some(function(panel) {
                return panel.get('isAreaHidden');
            });
        }.property('areaPanels.@each.isAreaHidden'),

        actions: {
            addExtensionArea: function() {
                var next = this.get('areaPanels').find(function(panel) {
                    return panel.get('isAreaHidden');
                });
                if (!next) return;
                var number = next.get('areaNumber');
                this.set('visibleAreaLimit', number);
                try {
                    window.localStorage.setItem(this.areaLayoutKey(), String(number));
                } catch (error) {
                    // The newly opened area stays visible for this visit.
                }
            }
        },

		init: function() {
			for (var k in var_init['ESTADO_PANELES']) {
				var_init['ESTADO_PANELES'][k]['parentcontroller'] = this;
			}
			var_init['ESTADO_PANELES']['Extension']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Area1']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Area2']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Area3']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Area4']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Area5']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Area6']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Area7']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Area8']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Area9']['typedclass'] = App.Extension;
			var_init['ESTADO_PANELES']['Queues']['typedclass'] = App.Queue;
			var_init['ESTADO_PANELES']['Conferences']['typedclass'] = App.Conference;
			var_init['ESTADO_PANELES']['Parkinglots']['typedclass'] = App.Parkinglot;
			var_init['ESTADO_PANELES']['TrunksSIP']['typedclass'] = App.IPTrunk;
			var_init['ESTADO_PANELES']['Trunks']['typedclass'] = App.DAHDISpan;
			
			this.extensions = App.PBXPanelController.create(var_init['ESTADO_PANELES']['Extension']);
            var areas = [];
            for (var number = 1; number <= 9; number++) {
                var area = App.PBXPanelController.create(var_init['ESTADO_PANELES']['Area' + number]);
                area.set('areaNumber', number);
                this.set('area' + number, area);
                areas.push(area);
            }
            this.set('areaPanels', Ember.A(areas));
            try {
                var saved = Number(window.localStorage.getItem(this.areaLayoutKey()));
                if (saved >= 1 && saved <= areas.length && saved % 1 === 0) {
                    this.set('visibleAreaLimit', saved);
                }
            } catch (error) {
                // Storage can be disabled. Keep the default area visible.
            }
			this.queues = App.PBXPanelController.create(var_init['ESTADO_PANELES']['Queues']);
			this.conferences = App.PBXPanelController.create(var_init['ESTADO_PANELES']['Conferences']);
			this.parkinglots = App.ParkingPanelController.create(var_init['ESTADO_PANELES']['Parkinglots']);
			this.dahdi = App.PBXPanelController.create(var_init['ESTADO_PANELES']['Trunks']);
			this.iptrunks = App.PBXPanelController.create(var_init['ESTADO_PANELES']['TrunksSIP']);
			
			setTimeout(this.pbxStatus.bind(this), 1);
            this.onVisibilityChange = this.pbxStatus_visibilityChanged.bind(this);
            document.addEventListener('visibilitychange', this.onVisibilityChange);
			$(window).unload(this.pbxStatus_shutdown.bind(this));
			
			// Esta variable puede usarse para localizar el resto de objetos en debug
			debug_root = this;
		},
		
        pbxStatus: function() {
            if (this.stopping || this.longPoll != null) return;
            var started = Date.now();
            var succeeded = false;
            var request = $.ajax({
                url: 'index.php',
                data: {menu: module_name, rawmode: 'yes', action: 'pbxSnapshot'},
                dataType: 'json',
                cache: false,
                timeout: 7000
            });
            this.longPoll = request;
            request.done(function(response) {
                if (this.stopping) return;
                if (response) verificar_error_session(response);
                if (response && response.operatorScope && var_init.PANEL_OPERATOR_SCOPE &&
                    response.operatorScope !== var_init.PANEL_OPERATOR_SCOPE) {
                    this.pbxStatus_shutdown();
                    window.location.assign(var_init.PANEL_STANDALONE ? '/monitoring' : '/index.php?menu=control_panel');
                    return;
                }
                if (!response || response.error || !response.snapshot || !Array.isArray(response.pbxchanges)) {
                    this.set('connected', false);
                    return;
                }
                try {
                    this.manejarRespuestaSnapshot(response);
                } catch (error) {
                    console.error('Could not apply PBX snapshot:', error);
                    this.set('connected', false);
                    return;
                }
                succeeded = true;
                this.setProperties({
                    connected: true,
                    lastSuccessfulUpdate: new Date().toLocaleTimeString(panelIsPersian() ? 'fa-IR' : 'en-GB', {
                        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
                    })
                });
            }.bind(this));
            request.fail(function() {
                this.set('connected', false);
            }.bind(this));
            request.always(function() {
                this.longPoll = null;
                if (!this.stopping) {
                    var interval = document.hidden ? 5000 : 1000;
                    var delay = succeeded ? Math.max(0, interval - (Date.now() - started)) : Math.max(3000, interval);
                    this.reconnectTimer = setTimeout(this.pbxStatus.bind(this), delay);
                }
            }.bind(this));
        },

        pbxStatus_visibilityChanged: function() {
            if (document.hidden || this.stopping || this.longPoll != null) return;
            clearTimeout(this.reconnectTimer);
            this.pbxStatus();
        },

        pbxStatus_shutdown: function() {
            this.stopping = true;
            document.removeEventListener('visibilitychange', this.onVisibilityChange);
            clearTimeout(this.reconnectTimer);
            if (this.longPoll != null) this.longPoll.abort();
            this.longPoll = null;
        },

        manejarRespuestaSnapshot: function(response) {
            var previous = this.snapshotIndex || Object.create(null);
            var next = Object.create(null);
            var changes = [];
            response.pbxchanges.forEach(function(obj) {
                var key = obj.objtype === 'phones' || obj.objtype === 'iptrunks' ? obj.channel :
                    (obj.objtype === 'dahdi' ? obj.span : obj.extension);
                var id = obj.objtype + ':' + key;
                var signature = JSON.stringify(obj);
                next[id] = {signature: signature, objtype: obj.objtype, key: key};
                if (!previous[id] || previous[id].signature !== signature) {
                    obj.changetype = previous[id] ? 'update' : 'create';
                    changes.push(obj);
                }
            });
            Object.keys(previous).forEach(function(id) {
                if (!next[id]) changes.push({objtype: previous[id].objtype, key: previous[id].key, changetype: 'delete'});
            });
            this.manejarRespuestaStatus({timestamp: response.timestamp, pbxchanges: changes});
            this.snapshotIndex = next;
        },

		localizarControladorExtension: function(key, value) {
			var controller = null;
			var objpos = null;
			var controllerList = ['extensions', 'area1', 'area2', 'area3', 'area4', 'area5', 'area6', 'area7', 'area8', 'area9'];
			for (var i = 0; i < controllerList.length; i++) {
				var c = this.get(controllerList[i]);
				if (c == null) return null;
				objpos = c.findIndexBy(key, value);
				if (objpos != null) {
					controller = c;
					break;
				}
			}
			return (objpos != null) ? [controller, objpos] : null;
		},
		
		manejarRespuestaStatus: function(respuesta) {
			//console.debug(respuesta);

			// Intentar recargar la página en caso de error
			if (respuesta.error != null) {
				window.alert(respuesta.error);
				location.reload();
				return false;
			}

			if (respuesta.timestamp != null) {
				App.ticks.initTick(respuesta.timestamp);
			}
			
			if (respuesta.estadoClienteHash == 'mismatch') {
				/* Ha ocurrido un error y se ha perdido sincronía. Si el hash que 
				 * recibió es distinto a estadoClienteHash entonces esta es una petición
				 * vieja. Si es idéntico debe de recargase la página.
				 */
				/*
				if (respuesta.hashRecibido == this.get('estadoClienteHash')) {
					// Realmente se ha perdido sincronía
					//console.error("Lost synchronization with server, reloading page...");
					location.reload();
				} else {
					// Se ha recibido respuesta luego de que supuestamente se ha parado
					//console.warn("Received mismatch from stale SSE session, ignoring...");
				}
				*/
				location.reload();
				return false;
			}
			this.set('estadoClienteHash', respuesta.estadoClienteHash);
			
			var initialQueues = [];
			// Manejar cada objeto a medida que llega.
			for (var i = 0; i < respuesta.pbxchanges.length; i++) {
				//console.log(respuesta);
				var obj = respuesta.pbxchanges[i];
				switch (obj.changetype) {
				case 'create':
					if (obj.objtype === 'queues') initialQueues.push(obj);
					this.insertPBXObject(obj);
					break;
				case 'update':
                    if (obj.objtype === 'queues') initialQueues.push(obj);
					this.updatePBXObject(obj);
					break;
				case 'delete':
					this.deletePBXObject(obj);
					break;
				default:
					console.debug('Unimplemented changetype: ' + obj.changetype);
					break;
				}
			}
			
			if (respuesta.pbxchanges.length || !this.get('summaryReady')) this.updateSummary();

			if (initialQueues.length) Ember.run.scheduleOnce('afterRender', null, function() {
                renderInitialQueues(initialQueues);
            });

			// Indicar a todos los controladores que se terminó la carga
			var controlkeys = ['extensions', 'area1', 'area2', 'area3', 'area4', 'area5', 'area6', 'area7', 'area8', 'area9','queues',
			                   'conferences', 'parkinglots', 'dahdi', 'iptrunks'];
			for (var i = 0; i < controlkeys.length; i++) {
				this.get(controlkeys[i]).set('finishedloading', true);
			}
			
			return true;
		},
		
        updateSummary: function() {
            var total = 0;
            var online = 0;
            var onCall = 0;
            var waiting = 0;
            var panels = ['extensions', 'area1', 'area2', 'area3', 'area4', 'area5', 'area6', 'area7', 'area8', 'area9'];

            panels.forEach(function(name) {
                this.get(name).forEach(function(extension) {
                    total++;
                    if (extension.get('registered')) online++;
                    if (extension.get('trunkstate') === 'Up') onCall++;
                });
            }, this);

            var queues = this.get('queues');
            var earliest = null;
            queues.forEach(function(queue) {
                waiting += queue.get('callers.length') || 0;
                var since = queue.get('oldestQueueSince');
                if (since !== null && (earliest === null || since < earliest)) earliest = since;
            });
            queues.forEach(function(queue) {
                queue.set('hasLongestWait', earliest !== null && queue.get('oldestQueueSince') === earliest);
            });

            this.setProperties({
                summaryTotal: total,
                summaryOnline: online,
                summaryOffline: total - online,
                summaryOnCall: onCall,
                summaryWaiting: waiting,
                summaryReady: true
            });
        },

		locateTargetController: function (obj) {
			var controller;
			
			switch (obj.objtype) {
			case 'phones':
				controller = this.get('extensions');
				switch (obj.current_area) {
				case 'Area1': controller = this.get('area1'); break;
				case 'Area2': controller = this.get('area2'); break;
				case 'Area3': controller = this.get('area3'); break;
				case 'Area4': controller = this.get('area4'); break;
				case 'Area5': controller = this.get('area5'); break;
				case 'Area6': controller = this.get('area6'); break;
				case 'Area7': controller = this.get('area7'); break;
				case 'Area8': controller = this.get('area8'); break;
				case 'Area9': controller = this.get('area9'); break;
				}
				break;
			case 'conferences':
			case 'parkinglots':
			case 'queues':
			case 'iptrunks':
			case 'dahdi':
				controller = this.get(obj.objtype); break;
			default:
				console.debug('Unimplemented type: ' + obj.objtype)
				return null;
			}
			return controller;
		},
		
		insertPBXObject: function(obj) {
		  var controller = this.locateTargetController(obj);
		  if (controller != null) controller.addTypedObject(obj);
          if (obj.objtype === 'queues') refreshAgents(obj.memberRefresh, obj.extension);
		},
		
		updatePBXObject: function(obj) {
			var dstController = this.locateTargetController(obj);
			var pbxobject;
			//console.log(obj);
			switch (obj.objtype) {
			case 'phones':
				var r = this.localizarControladorExtension('channel', obj.channel);
				var srcController = r[0];
				var extpos = r[1];
				if (srcController == null) {
					console.error('BUG: failed to fetch srcController for extension!');
					return;
				}
				pbxobject = srcController.objectAt(extpos);
				if (pbxobject.get('current_area') != obj.current_area) {
					// Cambiar de área el objeto
					srcController.removeAt(extpos);
					dstController.addTypedObject(obj);
					return;
				}
				break;
			case 'conferences':
			case 'parkinglots':
			case 'queues':
				var f = dstController.filterBy('extension', obj.extension);
				if (f.length > 0) pbxobject = f[0];
				break;
			case 'iptrunks':
				var f = dstController.filterBy('channel', obj.channel);
				if (f.length > 0) pbxobject = f[0];
				break;
			case 'dahdi':
				var f = dstController.filterBy('span', obj.span);
				if (f.length > 0) pbxobject = f[0];
				break;
			default:
				console.debug('Unimplemented type: ' + obj.objtype)
				break;
			}
			if (pbxobject != null) {
				for (var k in obj) switch (k) {	
				case 'collectionChanges':
					applyCallCollectionChanges(pbxobject, obj[k]);
					break;
				case 'memberRefresh':
					refreshAgents(obj.memberRefresh, obj.extension);
					pbxobject.set(k, obj[k]);
					break;
                case 'callers':
                    if (obj.objtype === 'queues') pbxobject.setCallers(obj.callers);
                    else pbxobject.set(k, obj[k]);
                    break;
				case 'members':	// para colas
					//pbxobject.setMembers(obj[k]);
					break;
				case 'active':	// para extensiones
					pbxobject.setActive(obj[k]);
					break;
				case 'chan':	// para líneas DAHDI
					pbxobject.setChan(obj[k]);
					break;
				default:
					pbxobject.set(k, obj[k]);
					break;
				}
			} else {
				console.debug('Could not locate controller or object for:');
				console.debug(obj);
			}
		},
		
        deletePBXObject: function(obj) {
            if (obj.objtype === 'phones') {
                var found = this.localizarControladorExtension('channel', obj.key);
                if (found) found[0].removeAt(found[1]);
                return;
            }
            var controller = this.get(obj.objtype);
            if (!controller) return;
            var field = obj.objtype === 'iptrunks' ? 'channel' : (obj.objtype === 'dahdi' ? 'span' : 'extension');
            var index = controller.findIndexBy(field, obj.key);
            if (index != null) controller.removeAt(index);
            if (obj.objtype === 'queues') delete queueMemberStates[obj.key];
        },
		
		// Mandar a actualizar al servidor el tamaño del panel
		updatePanelSize: function(sourcePanel, width, height) {
			var leftPanels = ['Extension', 'TrunksSIP', 'Trunks'];
			var rightPanels = ['Area1', 'Area2', 'Area3', 'Area4', 'Area5', 'Area6', 'Area7', 'Area8', 'Area9', 'Queues', 'Conferences', 'Parkinglots'];
			

			var panelGroups = {
				'left': [this.extensions, this.iptrunks, this.dahdi],
				'right': this.get('areaPanels').concat([this.queues, this.conferences, this.parkinglots])
			};
			var pgroup = null;

			for (var k in panelGroups) {
				if (panelGroups[k].findBy('name', sourcePanel) != null)
					pgroup = k;
			}
			if (pgroup == null) return;
			
			for (var i = 0; i < panelGroups[pgroup].length; i++) {
				panelGroups[pgroup][i].set('width', width);
			}
			$.post('index.php?menu=' + module_name + '&rawmode=yes', {
				menu:			module_name, 
				rawmode:		'yes',
				action:			'updatePanelSize',
				width:			width,
				panelgroup:		pgroup
			},
			function(respuesta) {
				verificar_error_session(respuesta);
				if (respuesta.status == 'error') {
					alert(respuesta.message);
				}
			}.bind(this), 'json');
		}

	});
	
	App.Router.map(function() {
		this.resource('desktop', { path: '/' }, function () {
			/*
			this.route('getconfiglog');
			this.route('endpointconfig', { path: '/endpointconfig/:id_endpoint' });
			*/
		});
	});
	
	App.DesktopRoute = Ember.Route.extend({
		/*
		setupController: function(controller, model) {
			controller.loadModels();
		}
		*/
	});
});



function initializeJQueryUIViews()
{
	// Put jQuery UI inside its own namespace
	JQ = {};

	// Create a new mixin for jQuery UI widgets using the Ember
	// mixin syntax.
	JQ.Widget = Em.Mixin.create({
	  // When Ember creates the view's DOM element, it will call this
	  // method.
	  didInsertElement: function() {
		// Make jQuery UI options available as Ember properties
	    var options = this._gatherOptions();

	    // Make sure that jQuery UI events trigger methods on this view.
	    this._gatherEvents(options);

	    // Create a new instance of the jQuery UI widget based on its `uiType`
	    // and the current element.
	    //var ui = jQuery.ui[this.get('uiType')](options, this.get('element'));
	    var uiType = this.get('uiType');
	    var ui = this.$();
	    if (typeof uiType == 'object') {
	    	for (var i = 0; i < uiType.length; i++)
	    		ui = ui[uiType[i]](options);
	    } else {
	    	//ui = this.$()[uiType](options);
	    	ui = ui[uiType](options);
	    }

	    // Save off the instance of the jQuery UI widget as the `ui` property
	    // on this Ember view.
	    this.set('ui', ui);
	  },

	  // When Ember tears down the view's DOM element, it will call
	  // this method.
	  willDestroyElement: function() {
		var ui = this.get('ui');
	    if (ui) {
	      // Tear down any observers that were created to make jQuery UI
	      // options available as Ember properties.
	      var observers = this._observers;
	      for (var prop in observers) {
	        if (observers.hasOwnProperty(prop)) {
	          this.removeObserver(prop, observers[prop]);
	        }
	      }
	      //ui._destroy();
		  var uiType = this.get('uiType');
          if (typeof uiType == 'object') {
		  	for (var i = 0; i < uiType.length; i++)
		  		ui = ui[uiType[i]]('destroy');
		  } else {
			  ui = ui[uiType]('destroy');
		  }
	    }
	  },

	  // Each jQuery UI widget has a series of options that can be configured.
	  // For instance, to disable a button, you call
	  // `button.options('disabled', true)` in jQuery UI. To make this compatible
	  // with Ember bindings, any time the Ember property for a
	  // given jQuery UI option changes, we update the jQuery UI widget.
	  _gatherOptions: function() {
	    var uiOptions = this.get('uiOptions'), options = {};

	    // The view can specify a list of jQuery UI options that should be treated
	    // as Ember properties.
	    if (uiOptions != null) uiOptions.forEach(function(key) {
	      options[key] = this.get(key);

	      // Set up an observer on the Ember property. When it changes,
	      // call jQuery UI's `setOption` method to reflect the property onto
	      // the jQuery UI widget.
	      var observer = function() {
	        var value = this.get(key);
	        var uiType = this.get('uiType');
	        this.get('ui')[uiType]('option', key, value);
	        //this.get('ui')._setOption(key, value);
	      };

	      this.addObserver(key, observer);

	      // Insert the observer in a Hash so we can remove it later.
	      this._observers = this._observers || {};
	      this._observers[key] = observer;
	    }, this);

	    return options;
	  },

	  // Each jQuery UI widget has a number of custom events that they can
	  // trigger. For instance, the progressbar widget triggers a `complete`
	  // event when the progress bar finishes. Make these events behave like
	  // normal Ember events. For instance, a subclass of JQ.ProgressBar
	  // could implement the `complete` method to be notified when the jQuery
	  // UI widget triggered the event.
	  _gatherEvents: function(options) {
	    var uiEvents = this.get('uiEvents') || [], self = this;

	    uiEvents.forEach(function(event) {
	      var callback = self[event];

	      if (callback) {
	        // You can register a handler for a jQuery UI event by passing
	        // it in along with the creation options. Update the options hash
	        // to include any event callbacks.
	        options[event] = function(event, ui) { return callback.call(self, event, ui); };
	      }
	    });
	  }
	});
	/*
	// Create a new Ember view for the jQuery UI Button widget
	JQ.Button = Em.View.extend(JQ.Widget, {
	  uiType: 'button',
	  uiOptions: ['label', 'disabled'],

	  tagName: 'button'
	});
	
	// Create a new Ember view for the jQuery UI Buttonset widget
	JQ.ButtonSet = Em.View.extend(JQ.Widget, {
	  uiType: 'buttonset'
	  //uiOptions: ['label', 'disabled']
	});
	// Create a new Ember view for the jQuery UI Progress Bar widget
	JQ.ProgressBar = Em.View.extend(JQ.Widget, {
	  uiType: 'progressbar',
	  uiOptions: ['value', 'max'],
	  uiEvents: ['change', 'complete']
	});
	*/
}




function formatoMilisegundo(msec)
{
	var tiempo = [0, 0, 0];
	tiempo[0] = (msec - (msec % 1000)) / 1000;
	tiempo[1] = (tiempo[0] - (tiempo[0] % 60)) / 60;
	tiempo[0] %= 60;
	tiempo[2] = (tiempo[1] - (tiempo[1] % 60)) / 60;
	tiempo[1] %= 60;
	var i = 0;
	for (i = 0; i < 3; i++) { if (tiempo[i] <= 9) tiempo[i] = "0" + tiempo[i]; }
	return tiempo[2] + ':' + tiempo[1] + ':' + tiempo[0];
}


//////////////////////////////////////////// BUTTONS CONTROL ////////////////////////////////////////////////////////////////////////////

var selectedContainer = null;
var selectedExtension = null;
var selectedTech 			= null;
var line1							= null;
var line2							= null;

function selectExtension(element, titleData) {
		//console.log(element);

    var idContainer = element[0].nodeValue;
    var classAttribute = element[1];
    var dataIdAttrAttribute = element[2];

    // Verifica si el contenedor tiene la clase 'pbxactive'
    var hasPbxActiveClass = classAttribute.value.includes('pbxactive');

    // Al principio, mantén las variables locales
    var localTech 			= null;
    var localExtension 	= null;
    var channel1 				= null;
    var channel2				= null;

    // Si se hace clic en el mismo contenedor, desmarca
    if (selectedContainer && selectedContainer.id === idContainer) {
        selectedContainer.classList.remove('is-selected'); // Desmarca el contenedor
        selectedContainer = null;
        selectedTech 			= null;
        selectedExtension = null;
        line1							= null;
        line2							= null;

        return;
    }

    // Obtener datos del contenedor si tiene la clase 'pbxactive'
    if (hasPbxActiveClass) {
        // Obtener el valor del atributo "data-idattr"
        if (dataIdAttrAttribute) {
            var dataIdAttrValue = dataIdAttrAttribute.value;

            // Dividir el valor en "tech" y "extension"
            var parts = dataIdAttrValue.split('/');
            if (parts.length === 2) {
                localTech = parts[0]; // Mantén las variables locales
                localExtension = parts[1].replace(/"/g, ''); // Mantén las variables locales
            }

            if (titleData.title1) {
						    const regexPattern = new RegExp(localTech + '/' + localExtension + '-([\\w-]+)');
						    
						    for (const key in titleData) {
						        if (titleData.hasOwnProperty(key)) {
						            const match = titleData[key].match(regexPattern);
						            if (match) {
						                if (!channel1) {
						                    channel1 = match[0];
						                } else if (!channel2) {
						                    channel2 = match[0];
						                    break; // Salir del bucle después de encontrar el segundo valor
						                }
						            }
						        }
						    }
						}
						// Mostrar los valores de line1 y line2 en la consola
						//console.log("line1:", channel1);
						//console.log("line2:", channel2);
        }
    } else {
    	if (selectedContainer){
        selectedContainer.classList.remove('is-selected'); // Desmarca el contenedor
    	}
        selectedContainer = null;
        selectedTech 			= null;
        selectedExtension = null;
        line1							= null;
        line2							= null;

    }

    // Desmarca el contenedor previamente seleccionado
    if (selectedContainer) {
        selectedContainer.classList.remove('is-selected');
    }

    // Actualiza las variables globales con las locales
    selectedTech 			= localTech;
    selectedExtension = localExtension;
    line1							= channel1;
    line2							= channel2;

    // Marca el nuevo contenedor si tiene la clase 'pbxactive'
    if (hasPbxActiveClass) {
        var containerExtension = document.getElementById(idContainer);
        if (containerExtension) {
            containerExtension.classList.add('is-selected');
            selectedContainer = containerExtension;
        }
    }
}


document.addEventListener("click", function(event) {
  setTimeout(function() {
    if (selectedContainer && !event.target.closest(".ExtensionStyle")) {
      selectedContainer.classList.remove('is-selected'); // Desmarca el contenedor cuando se hace clic en cualquier otro lugar del documento
      selectedContainer = null;
      selectedTech 			= null;
			selectedExtension = null;
			line1							= null;
			line2							= null;
    }
  }, 0);
});



function buttonAction(userExt, userTech, action){

	var sameUser 	 = parseInt(userExt);
	var userActive = false;

		if (userTech === 0){
			userTech = 'PJSIP'
		} else {
			userTech = 'SIP'
		}

		var divToFind = document.querySelector('div[data-idattr="'+userTech+'/'+userExt+'"]');

		//console.log(divToFind.attributes[1].textContent);

		if (divToFind && divToFind.attributes[1].textContent.includes('pbxactive')) {
		    userActive = true;
		}

	console.log(userActive);
	if (action === "Voicemail") {
		$.ajax({
					url: "/modules/"+module_name+"/libs/buttonActions.php",
					   type: "get", //send it through get method
					      data: {
								    	userExt: 						userExt,
								    	userTech: 					userTech, 
					            action: 						action,
					            },
						          success: function(response) {
						          console.log(response);
						          selectedExtension = null;
											selectedTech = null;
					            },
						          error: function(xhr) {
						          //Do Something to handle error
						          console.log(xhr);
						          alert(panelIsPersian() ? 'انجام این عملیات ممکن نشد.' : 'The action could not be completed.')
					            }
				});

	}else {

		if (!selectedExtension) {
				buttonWarning(1);
				selectedExtension = null;
				selectedTech = null;
		} else if (sameUser === parseInt(selectedExtension)){
				buttonWarning(2);
				selectedExtension = null;
				selectedTech = null;
		} else if (userActive !== true){
				buttonWarning(4);
				selectedExtension = null;
				selectedTech = null;
		}else {
				$.ajax({
					url: "/modules/"+module_name+"/libs/buttonActions.php",
					   type: "get", //send it through get method
					      data: {
								    	userExt: 						userExt,
								    	userTech: 					userTech, 
					            selectedExtension: 	parseInt(selectedExtension),
					            selectedTech: 			selectedTech,
					            action: 						action,
					            },
						          success: function(response) {
						          console.log(response);
						          selectedExtension = null;
											selectedTech = null;
					            },
						          error: function(xhr) {
						          //Do Something to handle error
						          console.log(xhr);
						          alert(panelIsPersian() ? 'انجام این عملیات ممکن نشد.' : 'The action could not be completed.')
					            }
				});
		}
	}

	selectedExtension = null;
	selectedTech = null;
	
};

function buttonHangup(userExt, userTech, line, action){
	var userLoged = parseInt(userExt);

	if (userTech === 0){
		userTech = 'PJSIP'
	} else {
		userTech = 'SIP'
	}

	if (!selectedExtension) {
			buttonWarning(1);
				selectedExtension = null;
				selectedTech 			= null;
				line1							= null;
				line2							= null;
	} else if (line === null){
			buttonWarning(3);
				selectedExtension = null;
				selectedTech 			= null;
				line1							= null;
				line2							= null;
	} else {
					$.ajax({
				          url: "/modules/"+module_name+"/libs/buttonActions.php",
				          type: "get", //send it through get method
				             data: {
							    					userExt: 						userExt,
							    					userTech: 					userTech, 
				                    selectedExtension: 	parseInt(selectedExtension),
				                    selectedTech: 			selectedTech,
				                    action: 						action,
				                    line: 							line,
				                    },
					                    success: function(response) {
					                    console.log(response);
					                    selectedExtension = null;
															selectedTech 			= null;
															line1							= null;
															line2							= null;
				                    },
					                    error: function(xhr) {
					                    //Do Something to handle error
					                    console.log(xhr);
					                    alert(panelIsPersian() ? 'انجام این عملیات ممکن نشد.' : 'The action could not be completed.')
				                  	}
				        });
	}

	selectedExtension = null;
	selectedTech 			= null;
	line1							= null;
	line2							= null;
};



function buttonWarning(number) {
    var messages = panelIsPersian() ? [
        'یک داخلی مقصد انتخاب کنید.',
        'داخلی خودتان را نمی‌توانید به‌عنوان مقصد انتخاب کنید.',
        'روی این خط از داخلی انتخاب‌شده تماس فعالی وجود ندارد.',
        'داخلی شما برای انجام این عملیات متصل نیست.',
        'هیچ داخلی‌ای به حساب شما اختصاص داده نشده است.'
    ] : [
        'Select a destination extension.',
        'You cannot select your own extension as the destination.',
        'There is no active call on this line of the selected extension.',
        'Your extension is disconnected.',
        'Your account has no assigned extension.'
    ];
    var message = messages[number - 1];
    if (!message) return;

    const notificationContainer = document.createElement('div');
    notificationContainer.className = 'notification-container monitoring-notification';
    notificationContainer.dir = panelIsPersian() ? 'rtl' : 'ltr';
    const notification = document.createElement('p');
    notification.className = 'notification-message';
    notification.textContent = message;
    notificationContainer.appendChild(notification);

    document.body.appendChild(notificationContainer);

    setTimeout(function() {
        notificationContainer.style.opacity = '1';
    }, 100);

    setTimeout(function() {
        notificationContainer.style.opacity = '0';

        setTimeout(function() {
            document.body.removeChild(notificationContainer);
        }, 500);
    }, 2500);
}



////////////////////////////////////////////AGENTS CONTROL STATUS ////////////////////////////////////////////////////////////////////////////



// The first AMI snapshot already includes members and queue statistics.
// Render it directly instead of making a second QueueStatus request.
function renderInitialQueues(queues) {
    if (queues.some(function(queue) {
        return !queue.memberRefresh || queue.Completed == null || queue.Abandoned == null;
    })) {
        return; // The authenticated snapshot supplies the queue state.
    }
    actualizarUI(queues.map(function(queue) {
        var members = queue.memberRefresh.map(function(member) {
            var location = member.Interface || '';
            return {
                Name: member.MemberName,
                Location: location.substring(location.indexOf('/') + 1).split('@')[0],
                Status: member.Status,
                Paused: member.Paused
            };
        });
        members.sort(function(a, b) { return parseInt(a.Location, 10) - parseInt(b.Location, 10); });
        return {Queue: String(queue.extension), Completed: queue.Completed, Abandoned: queue.Abandoned, Members: members};
    }));
}

// Queue statistics are included in every one-second snapshot.

function actualizarUI(data) {
    // Recorre los datos y crea o actualiza los elementos correspondientes
    data.forEach(queueData => {
        const queueNumber = queueData.Queue.trim();
        const divConDataIDAttr = document.querySelector(`[data-idattr="QUEUE/${queueNumber}"]`);
        
        if (divConDataIDAttr) {
            const queueAgentsDiv = divConDataIDAttr.querySelector('.Queue-Agents');

            if (queueAgentsDiv) {
                var html = '';

                if (queueData.Members) {
                    html += '<span>';
                    html += panelIsPersian() ? '<strong>کارشناس:</strong>' : '<strong>Agents:</strong>';
                    html += '</span>';
                    html += '<br>';

                    queueData.Members.forEach(member => {
                        html += generateAgentHTML(member, queueNumber);
                    });
                }

                queueAgentsDiv.innerHTML = html;
            }
            const queueParameters = divConDataIDAttr.querySelector('.queueParameters');
            const answeredStat = queueParameters && queueParameters.querySelector('[data-queue-stat="answered"]');
            if (answeredStat) {
                const abandonedStat = queueParameters.querySelector('[data-queue-stat="abandoned"]');
                const rateStat = queueParameters.querySelector('[data-queue-stat="answer-rate"]');
                const answered = Number(queueData.Completed);
                const abandoned = Number(queueData.Abandoned);
                const total = answered + abandoned;
                const validAnswered = queueData.Completed != null && Number.isInteger(answered) && answered >= 0;
                const validAbandoned = queueData.Abandoned != null && Number.isInteger(abandoned) && abandoned >= 0;

                answeredStat.textContent = validAnswered ? answered : '–';
                abandonedStat.textContent = validAbandoned ? abandoned : '–';
                rateStat.textContent = validAnswered && validAbandoned && total > 0
                    ? Math.round(answered / total * 100) + '%'
                    : '–';
            } else if (queueParameters) {
            	var html = '';
            	html += '<div>';
							html += '<span class="answered" style="margin-right: 20px"><strong>' + (panelIsPersian() ? 'پاسخ‌داده‌شده:' : 'Answered:') + '</strong> (' + queueData.Completed + ')</span>';
							html += '<span class="abandoned"><strong>' + (panelIsPersian() ? 'رهاشده:' : 'Abandoned:') + '</strong> (' + queueData.Abandoned + ')</span>';
							html += '</div>';
              queueParameters.innerHTML = html;
            }
            refreshAgents(queueMemberStates[queueNumber], queueNumber);
        }
    });
}


function generateAgentHTML(member) {
    var html = '';
    var status = memberStatus(member.Status, member.Paused);

    html += '<div class="agent-container" data-member-number="'+ member.Location + '">';
    html += status.circleHTML; // Aquí utilizamos el HTML del círculo
    html += '<span class="agent-info">' + status.statusImage +'</span>';
    if (member.Name.includes("Local/")) {
    	html +=	'<span style="margin-left:1px">'+ member.Name +'</span><br>';
		} else {
			html +=	'<span style="margin-left:1px">'+ member.Location +' - '+ member.Name +'</span><br>';
		}
    html += '</div>';

    return html;
}

// Queue member states are queue-specific (including pause state). Reapply the
// latest stream state after a slower statistics request rebuilds the agent DOM.
var queueMemberStates = Object.create(null);

function refreshAgents(members, queue) {
    if (!members || queue == null) return;
    queueMemberStates[queue] = members;
    var containers = document.querySelectorAll('[data-idattr]');
    for (var i = 0; i < containers.length; i++) {
        if (containers[i].getAttribute('data-idattr') !== 'QUEUE/' + queue) continue;
        var agents = containers[i].querySelectorAll('.agent-container');
        members.forEach(function(item) {
            var location = item.Interface || item.Location || '';
            var number = location.substring(location.indexOf('/') + 1).split('@')[0];
            if (!number) return;
            for (var j = 0; j < agents.length; j++) {
                if (agents[j].getAttribute('data-member-number') !== number) continue;
                var status = memberStatus(item.Status, item.Paused);
                agents[j].innerHTML = status.circleHTML + '<span class="agent-info">' +
                    status.statusImage + number + ' - ' + item.MemberName + '</span><br>';
            }
        });
    }
}

function memberStatus(status, paused) {
    status = String(status);
    paused = paused == null ? "0" : String(paused);
    if (paused !== "0" && status !== "5") {
        return {
            statusImage: "<i class='fa fa-pause' style='padding-right:4px; padding-left:1px; font-size:13px'></i>",
circleHTML: '<div class="circle yellow" title="' + (panelIsPersian() ? 'در حالت مکث' : 'Paused') + '"></div>'
        };
    }

    switch (status) {
        case '1':
            return {
                statusImage: '<img src="/modules/'+module_name+'/images/' + (panelIsPersian() ? 'agent-available.png' : 'agent-available-en.png') + '" alt="" style="padding-right:1px;"/>',
                circleHTML: '<span class="circle green" title="' + (panelIsPersian() ? 'آماده' : 'Available') + '"></span>'
            };
        case '2':
            return {
                statusImage: '<img src="/modules/'+module_name+'/images/agent-busy.png" alt="" style="padding-right:1px;"/>',
                circleHTML: '<div class="circle orange" title="' + (panelIsPersian() ? 'در حال مکالمه' : 'Busy') + '"></div>'
            };
        case '4':
            return {
                statusImage: '<img src="/modules/'+module_name+'/images/agent-busy.png" alt="" style="padding-right:1px;"/>',
                circleHTML: '<div class="circle strong-red" title="' + (panelIsPersian() ? 'نامعتبر' : 'Invalid') + '"></div>'
            };
        case '5':
            return {
statusImage: '<i class="fa fa-phone-slash" style="color:#e74c3c; font-size:16px;"></i>',
        circleHTML: '<div class="circle strong-red" title="' + (panelIsPersian() ? 'قطع شده' : 'Disconnected') + '"></div>'
            };
        case '6':
            return {
                statusImage: '<img src="/modules/'+module_name+'/images/agent-ringing.gif" alt="" style="padding-right:1px;"/>',
                circleHTML: '<div class="circle yellow" title="' + (panelIsPersian() ? 'در حال زنگ' : 'Ringing') + '"></div>'
            };
        case '7':
            return {
                statusImage: '<img src="/modules/'+module_name+'/images/agent-busy.png" alt="" style="padding-right:1px;"/>',
                circleHTML: '<div class="circle orange-yellow" title="' + (panelIsPersian() ? 'در حال زنگ حین مکالمه' : 'Ringing while busy') + '"></div>'
            };
        case '8':
            return {
                statusImage: "<i class='fa fa-stop' style='padding-right:4px; padding-left:1px; font-size:13px'></i>",
                circleHTML: '<div class="circle orange" title="' + (panelIsPersian() ? 'در انتظار' : 'On hold') + '"></div>'
            };
        default:
            return {
                statusImage: "",
                circleHTML: '<div class="circle unknown"></div>'
            };
    }
}


function refreshQueueParameters(queue) {
    var match = /^QUEUE\/([0-9]{1,20})$/.exec(String(queue || ''));
    if (!match) return;
    $.post('/index.php?menu=control_panel&rawmode=yes', {
        menu: 'control_panel',
        rawmode: 'yes',
        action: 'resetQueueStats',
        queue: match[1],
        token: var_init.QUEUE_RESET_TOKEN
    }, function(response) {
        verificar_error_session(response);
        if (response.status !== 'success') {
            alert(response.message || (panelIsPersian() ? 'بازنشانی آمار صف ناموفق بود.' : 'Queue statistics could not be reset.'));
        }
        // The next regular snapshot refreshes the numbers.
    }, 'json').fail(function() {
        alert(panelIsPersian() ? 'بازنشانی آمار صف ناموفق بود.' : 'Queue statistics could not be reset.');
    });
}

