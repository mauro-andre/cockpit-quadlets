PLUGIN_NAME = cockpit-quadlets
PREFIX ?= $(HOME)/.local/share/cockpit

all: build

node_modules: package.json
	npm install

build: node_modules
	node build.js

watch: node_modules
	node build.js --watch

install: build
	mkdir -p $(PREFIX)/$(PLUGIN_NAME)
	cp dist/index.js dist/index.js.map $(PREFIX)/$(PLUGIN_NAME)/
	cp src/index.html $(PREFIX)/$(PLUGIN_NAME)/
	cp manifest.json $(PREFIX)/$(PLUGIN_NAME)/

devel-install: build
	mkdir -p $(PREFIX)
	ln -sfn $(CURDIR)/dist $(PREFIX)/$(PLUGIN_NAME)
	cp src/index.html dist/
	cp manifest.json dist/

clean:
	rm -rf dist

.PHONY: all build watch install devel-install clean
