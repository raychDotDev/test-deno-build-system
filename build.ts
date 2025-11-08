import * as fs from "https://deno.land/std@0.224.0/fs/mod.ts";
const CC = "gcc";
const SRC_DIR = "/src/";
const OBJ_DIR = "/obj/";
const OUT_DIR = "/bin/";

const CC_ARGS = ["-std=c23", "-static", "-openmp"];

const LD_ARGS: string[] = ["-Iinclude"];
if (Deno.build.os == "windows") {
	LD_ARGS.push(
		"-lraylib",
		"-lraylib.dll",
		"-lopengl32",
		"-lgdi32",
		"-lwinmm",
	);
} else if (Deno.build.os == "linux") {
	LD_ARGS.push( 
		"-lraylib",
		"-lm",
	);
} else {
	Deno.exit(-1);
}
const TARGET = "test";
const SOURCES: string[] = [];
const FILE_EXT = ".c";
for (const entry of fs.walkSync(Deno.cwd() + SRC_DIR)) {
	if (entry.isFile && entry.path.endsWith(FILE_EXT)) {
		SOURCES.push(entry.path);
	}
}
const OBJECTS: string[] = [];
for (const entry of SOURCES) {
	OBJECTS.push(entry.replace(".c", ".o").replace(SRC_DIR, OBJ_DIR));
}
if (import.meta.main) {
	const proc = Deno.args[0];
	const out_path = Deno.cwd() + OUT_DIR;
	if (!fs.existsSync(out_path)) {
		Deno.mkdirSync(out_path);
	}
	const obj_path = Deno.cwd() + OBJ_DIR;
	if (!fs.existsSync(obj_path)) {
		Deno.mkdirSync(obj_path);
	}
	if (proc == "build") {
		let cargs = CC_ARGS;
		cargs.push("-c");
		cargs = cargs.concat(SOURCES);
		cargs.push("-o");
		cargs = cargs.concat(OBJECTS);
		const compile = new Deno.Command(CC, { args: cargs });
		let largs = OBJECTS;
		largs.push("-o", Deno.cwd() + OUT_DIR + TARGET);
		largs = largs.concat(LD_ARGS);
		const link = new Deno.Command(CC, { args: largs });
		const cres = compile.spawn();
		await cres.output();
		const lres = link.spawn();
		await lres.output();
	}
	if (proc == "clean") {
		Deno.removeSync(out_path, { recursive: true });
		Deno.removeSync(obj_path, { recursive: true });
	}
}
