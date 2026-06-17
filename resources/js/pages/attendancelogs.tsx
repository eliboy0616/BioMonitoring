import { useEffect, useMemo, useState, useRef } from "react"

import { router } from "@inertiajs/react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface AttendanceLog {
    ID: number
    FullName: string
    BioID: string
    LogType: string
    LogTime: string
    TerminalId: string
}

export default function AttendanceLogs() {

    const terminalMap: Record<string, string> = {
        "BIOMETRICS-PC01": "LOBBY-PC-01",
        "BIO-LOBBY-PC02": "LOBBY-PC-02",
        "BIO-LBY-PC03": "LOBBY-PC-03",

        "BIO-OPD-PC01": "OPD-PC-01",
        "IMISS-BIO-LT02": "OPD-LT-01",

        "BIO-NMB-PC01": "NMB-PC-01",

        "BUCAS-01": "BUCAS-PC-01",

        "BGHMC-IMISS-01": "IMISS-PC-01",

        "BGHMC-OBBRIDGE-01": "OBBRIDGE-PC-01"
    }

    const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([])
    const [loading, setLoading] = useState(true)

    const [search, setSearch] = useState("")
    const [rowsPerPage, setRowsPerPage] = useState(10)
    const [currentPage, setCurrentPage] = useState(1)

    const lastIdRef = useRef<number | null>(null)
    const latestIdRef = useRef<number | null>(null)

    const [hasMore, setHasMore] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)

    const isFetchingRef = useRef(false)

    useEffect(() => {

        const firstLoad = async () => {

            setLoading(true)

            try {

                const response = await fetch(
                    "/attendancelogs/data?limit=100"
                )

                const result = await response.json()

                const logs: AttendanceLog[] = result.data || []

                setAttendanceLogs(logs)

                lastIdRef.current = result.lastId

                if (logs.length > 0) {
                    latestIdRef.current = logs[0].ID
                }

            } catch (error) {

                console.error(error)

            } finally {

                setLoading(false)
            }
        }

        firstLoad()

    }, [])

    useEffect(() => {

        const fetchMoreLogs = async () => {

            if (
                isFetchingRef.current ||
                !hasMore ||
                !lastIdRef.current
            ) return

            isFetchingRef.current = true

            try {

                const response = await fetch(
                    `/attendancelogs/data?lastId=${lastIdRef.current}&limit=50000`
                )

                const result = await response.json()

                const newLogs: AttendanceLog[] = result.data || []

                if (newLogs.length === 0) {
                    setHasMore(false)
                    return
                }

                setAttendanceLogs(prev => {

                    const existingIds = new Set(
                        prev.map(log => log.ID)
                    )

                    const uniqueLogs = newLogs.filter(
                        log => !existingIds.has(log.ID)
                    )

                    return [...prev, ...uniqueLogs]

                })

                lastIdRef.current = result.lastId

            }
            catch (error) {

                console.error(error)

            }
            finally {

                isFetchingRef.current = false
            }
        }

        const interval = setInterval(
            fetchMoreLogs,
            100
        )

        return () => clearInterval(interval)

    }, [hasMore])

    useEffect(() => {

        const fetchNewLogs = async () => {

            if (!latestIdRef.current)
                return

            const response = await fetch(
                `/attendancelogs/new?latestId=${latestIdRef.current}`
            )

            const result = await response.json()

            const newLogs: AttendanceLog[] = result.data || []

            if (newLogs.length > 0) {

                setAttendanceLogs(prev => {

                    const existingIds = new Set(
                        prev.map(log => log.ID)
                    )

                    const uniqueLogs = newLogs.filter(
                        (log: AttendanceLog) => !existingIds.has(log.ID)
                    )

                    return [
                        ...uniqueLogs.reverse(),
                        ...prev
                    ]

                })

                latestIdRef.current =
                    newLogs[newLogs.length - 1].ID
            }
        }

        const interval = setInterval(fetchNewLogs, 100)

        return () => clearInterval(interval)

    }, [])

    /* SEARCH FILTER */
    const filteredLogs = useMemo(() => {

        const keyword = search.toLowerCase()

        return attendanceLogs.filter((log) => {

            const fullName = (log.FullName ?? "").toLowerCase()
            const bioID = String(log.BioID ?? "").toLowerCase()
            const logType = (log.LogType ?? "").toLowerCase()
            const logTime = (log.LogTime ?? "").toLowerCase()

            const terminal = (
                terminalMap[log.TerminalId] ||
                log.TerminalId ||
                ""
            ).toLowerCase()

            return (
                fullName.includes(keyword) ||
                bioID.includes(keyword) ||
                logType.includes(keyword) ||
                logTime.includes(keyword) ||
                terminal.includes(keyword)
            )
        })

    }, [attendanceLogs, search])

    /* PAGINATION */
    const totalPages = Math.ceil(filteredLogs.length / rowsPerPage)

    const paginatedLogs = useMemo(() => {

        const start =
            (currentPage - 1) * rowsPerPage

        const end =
            start + rowsPerPage

        return filteredLogs.slice(start, end)

    }, [filteredLogs, currentPage, rowsPerPage])

    /* PAGE BUTTONS */
    const getPaginationPages = (
        current: number,
        total: number
    ) => {

        const pages: (number | string)[] = []

        if (total <= 7) {

            for (let i = 1; i <= total; i++) {
                pages.push(i)
            }

        } else {

            pages.push(1)

            if (current > 3) {
                pages.push("...")
            }

            for (
                let i = Math.max(2, current - 1);
                i <= Math.min(total - 1, current + 1);
                i++
            ) {
                pages.push(i)
            }

            if (current < total - 2) {
                pages.push("...")
            }

            pages.push(total)
        }

        return pages
    }

    return (

        <div className="flex flex-col gap-4 p-4">

            {/* HEADER */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Attendance Logs
                    </h1>

                    <p className="text-muted-foreground">
                        View and monitor employee attendance logs.
                    </p>
                </div>
            </div>

            <Card className="w-full">

                <CardHeader className="flex flex-row items-center justify-between">
                    <i className="bi bi-database-fill text-muted-foreground text-lg"></i>
                </CardHeader>

                <CardContent>

                    <div className="w-full overflow-x-auto">

                        {/* FILTERS */}
                        <div className="flex justify-between items-center mb-3">

                            <div className="flex items-center gap-2 text-sm">
                                <span>Show</span>

                                <Select
                                    value={String(rowsPerPage)}
                                    onValueChange={(value) => {
                                        setRowsPerPage(Number(value))
                                        setCurrentPage(1)
                                    }}
                                >
                                    <SelectTrigger className="w-[90px]">
                                        <SelectValue />
                                    </SelectTrigger>

                                    <SelectContent>
                                        <SelectItem
                                            value="10"
                                            className="hover:bg-[rgba(0,113,107,0.35)] focus:bg-[rgba(0,113,107,0.35)]"
                                        >
                                            10
                                        </SelectItem>

                                        <SelectItem
                                            value="25"
                                            className="hover:bg-[rgba(0,113,107,0.35)] focus:bg-[rgba(0,113,107,0.35)]"
                                        >
                                            25
                                        </SelectItem>

                                        <SelectItem
                                            value="50"
                                            className="hover:bg-[rgba(0,113,107,0.35)] focus:bg-[rgba(0,113,107,0.35)]"
                                        >
                                            50
                                        </SelectItem>

                                        <SelectItem
                                            value="100"
                                            className="hover:bg-[rgba(0,113,107,0.35)] focus:bg-[rgba(0,113,107,0.35)]"
                                        >
                                            100
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                <span>entries</span>
                            </div>

                            <input
                                type="text"
                                placeholder="Search..."
                                className="border rounded px-3 py-1 text-sm"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value)
                                    setCurrentPage(1)
                                }}
                            />

                        </div>

                        {/* TABLE */}
                        <table className="w-full table-fixed text-sm border rounded-xl overflow-hidden">

                            <thead className="bg-muted text-[#00716b]">

                                <tr>
                                    <th className="p-3 text-center w-[10%]">
                                        LOG NUMBER
                                    </th>

                                    <th className="p-3 text-left w-[30%]">
                                        FULL NAME
                                    </th>

                                    <th className="p-3 text-center w-[10%]">
                                        BIOMETRIC ID
                                    </th>

                                    <th className="p-3 text-center w-[10%]">
                                        LOG TYPE
                                    </th>

                                    <th className="p-3 text-center w-[30%]">
                                        LOG TIME
                                    </th>

                                    <th className="p-3 text-left w-[20%]">
                                        TERMINAL ID
                                    </th>
                                </tr>

                            </thead>

                            <tbody>

                                {loading ? (

                                    <tr>
                                        <td colSpan={6} className="p-4 text-center">
                                            Loading data...
                                        </td>
                                    </tr>

                                ) : paginatedLogs.length > 0 ? (

                                    paginatedLogs.map((log) => (

                                        <tr
                                            key={log.ID}
                                            className="border-t hover:bg-[rgba(0,113,107,0.08)]"
                                        >

                                            <td className="p-3 text-center">
                                                {log.ID}
                                            </td>

                                            <td className="p-3 text-left">
                                                {log.FullName.toUpperCase()}
                                            </td>

                                            <td className="p-3 text-center">
                                                {log.BioID}
                                            </td>

                                            <td className="p-3 text-center">
                                                {log.LogType}
                                            </td>

                                            <td className="p-3 text-center">
                                                {log.LogTime}
                                            </td>

                                            <td className="p-3 text-left">
                                                {terminalMap[log.TerminalId] || log.TerminalId}
                                            </td>

                                        </tr>

                                    ))

                                ) : (

                                    <tr>

                                        <td
                                            colSpan={5}
                                            className="p-4 text-center text-muted-foreground"
                                        >
                                            No attendance logs found.
                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                        {/* PAGINATION */}
                        <div className="flex justify-between items-center mt-4 text-sm">

                            <span>

                                Showing{" "}

                                {(currentPage - 1) * rowsPerPage + 1}

                                {" "}to{" "}

                                {Math.min(
                                    currentPage * rowsPerPage,
                                    filteredLogs.length
                                )}

                                {" "}of{" "}

                                {filteredLogs.length}

                                {" "}entries

                            </span>

                            <div className="flex items-center gap-1">

                                <button
                                    className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-[rgba(0,113,107,0.6)]"
                                    onClick={() =>
                                        setCurrentPage((p) => p - 1)
                                    }
                                    disabled={currentPage === 1}
                                >
                                    Previous
                                </button>

                                {getPaginationPages(
                                    currentPage,
                                    totalPages
                                ).map((page, idx) => {

                                    if (page === "...") {

                                        return (
                                            <span
                                                key={idx}
                                                className="px-3 py-1 text-gray-500"
                                            >
                                                ...
                                            </span>
                                        )
                                    }

                                    return (

                                        <button
                                            key={idx}
                                            onClick={() =>
                                                setCurrentPage(Number(page))
                                            }
                                            className={`px-3 py-1 border rounded hover:bg-[rgba(0,113,107,0.6)] ${currentPage === page
                                                ? "bg-[#00716b] text-white"
                                                : "bg-white text-gray-700"
                                                }`}
                                        >
                                            {page}
                                        </button>

                                    )
                                })}

                                <button
                                    className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-[rgba(0,113,107,0.6)]"
                                    onClick={() =>
                                        setCurrentPage((p) => p + 1)
                                    }
                                    disabled={currentPage === totalPages}
                                >
                                    Next
                                </button>

                            </div>

                        </div>

                    </div>

                </CardContent>

            </Card>

        </div >
    )
}
