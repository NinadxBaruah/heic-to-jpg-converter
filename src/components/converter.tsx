"use client"

import { useState, useCallback, useRef } from "react"
// heic2any imported dynamically
import { Upload, X, Loader2, Download, RefreshCw, Image as ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

export function Converter() {
    const [file, setFile] = useState<File | null>(null)
    const [converting, setConverting] = useState(false)
    const [resultUrl, setResultUrl] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [dragActive, setDragActive] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true)
        } else if (e.type === "dragleave") {
            setDragActive(false)
        }
    }, [])

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSetFile(e.dataTransfer.files[0])
        }
    }, [])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault()
        if (e.target.files && e.target.files[0]) {
            validateAndSetFile(e.target.files[0])
        }
    }

    const validateAndSetFile = (file: File) => {
        const validTypes = ["image/heic", "image/heif"]
        const isHeicExt = /\.(heic|heif)$/i.test(file.name)

        if (validTypes.includes(file.type) || isHeicExt) {
            setFile(file)
            setError(null)
            setResultUrl(null)
        } else {
            setError("Please upload a valid HEIC/HEIF image")
        }
    }

    const convert = async () => {
        if (!file) return

        try {
            setConverting(true)
            setError(null)

            const heic2any = (await import("heic2any")).default

            const resultBlob = await heic2any({
                blob: file,
                toType: "image/jpeg",
                quality: 0.9
            })

            const url = URL.createObjectURL(
                Array.isArray(resultBlob) ? resultBlob[0] : resultBlob
            )
            setResultUrl(url)
        } catch (err) {
            console.error(err)
            setError("Conversion failed. The file might be corrupted or incompatible.")
        } finally {
            setConverting(false)
        }
    }

    const reset = () => {
        setFile(null)
        setResultUrl(null)
        setError(null)
        if (inputRef.current) inputRef.current.value = ""
    }

    return (
        <Card className="w-full max-w-md mx-auto p-6 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 shadow-xl">

            {!file && (
                <div
                    className={cn(
                        "relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl transition-all cursor-pointer bg-zinc-50 dark:bg-zinc-900/50",
                        dragActive ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600"
                    )}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                >
                    <input
                        ref={inputRef}
                        type="file"
                        className="hidden"
                        accept=".heic,.heif"
                        onChange={handleChange}
                    />
                    <div className="flex flex-col items-center gap-4 text-center p-4">
                        <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500">
                            <Upload className="w-8 h-8" />
                        </div>
                        <div>
                            <p className="font-medium text-zinc-900 dark:text-zinc-100">Click or drag file to this area to upload</p>
                            <p className="text-sm text-zinc-500 mt-1">Support for a single HEIC file</p>
                        </div>
                    </div>
                </div>
            )}

            {file && !resultUrl && (
                <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-4 p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800">
                        <div className="p-2 rounded-md bg-white dark:bg-zinc-800 shadow-sm">
                            <ImageIcon className="w-6 h-6 text-zinc-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate text-zinc-900 dark:text-zinc-100">{file.name}</p>
                            <p className="text-xs text-zinc-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        <button
                            onClick={reset}
                            className="p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded-full transition-colors"
                            disabled={converting}
                        >
                            <X className="w-5 h-5 text-zinc-500" />
                        </button>
                    </div>

                    <Button
                        onClick={convert}
                        disabled={converting}
                        size="lg"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        {converting ? (
                            <>
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                Converting...
                            </>
                        ) : (
                            "Convert to JPG"
                        )}
                    </Button>
                </div>
            )}

            {resultUrl && (
                <div className="flex flex-col gap-6 animate-in fade-in zoom-in-95 duration-200">
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-zinc-900 flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
                        <img src={resultUrl} alt="Converted" className="max-h-full max-w-full object-contain" />
                    </div>

                    <div className="flex flex-col gap-3">
                        <a
                            href={resultUrl}
                            download={`${file?.name.replace(/\.(heic|heif)$/i, '')}.jpg`}
                            className="w-full"
                        >
                            <Button className="w-full bg-green-600 hover:bg-green-700 text-white" size="lg">
                                <Download className="w-4 h-4 mr-2" />
                                Download JPG
                            </Button>
                        </a>

                        <Button variant="outline" onClick={reset}>
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Convert Another
                        </Button>
                    </div>
                </div>
            )}

            {error && (
                <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm text-center">
                    {error}
                </div>
            )}
        </Card>
    )
}
